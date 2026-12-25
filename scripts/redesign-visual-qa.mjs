/* global Buffer, WebSocket, console, fetch, setTimeout */
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { URL } from 'node:url';
import { argv } from 'node:process';

const chrome = 'http://127.0.0.1:9227';
const output = resolve('../tmp/responsive-v2/capturas');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.pdf': 'application/pdf' };
async function serve(folder) {
  const root = resolve(folder);
  const server = createServer(async (request, response) => {
    const pathname = new URL(request.url, 'http://localhost').pathname;
    const candidate = resolve(root, '.' + decodeURIComponent(pathname));
    const file = extname(candidate) && candidate.startsWith(root + sep) ? candidate : resolve(root, 'index.html');
    try {
      const contents = await readFile(file);
      response.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' });
      response.end(contents);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  return { server, url: `http://127.0.0.1:${server.address().port}` };
}
await mkdir(output, { recursive: true });
const target = await fetch(`${chrome}/json/new?about:blank`, { method: 'PUT' }).then((res) => res.json());
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((done, reject) => {
  socket.addEventListener('open', done, { once: true });
  socket.addEventListener('error', reject, { once: true });
});
let nextId = 0;
const pending = new Map();
socket.addEventListener('message', ({ data }) => {
  const message = JSON.parse(data);
  if (!pending.has(message.id)) return;
  const { done, reject } = pending.get(message.id);
  pending.delete(message.id);
  if (message.error) reject(new Error(message.error.message));
  else done(message.result);
});
function call(method, params = {}) {
  return new Promise((done, reject) => {
    const id = ++nextId;
    pending.set(id, { done, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
}
async function run(expression) {
  const result = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
  return result.result.value;
}
async function navigate(base, path) {
  await call('Page.navigate', { url: base + path });
  for (let attempts = 0; attempts < 150; attempts += 1) {
    await new Promise((done) => setTimeout(done, 100));
    if (await run(`location.href === ${JSON.stringify(base + path)} && !!document.querySelector('main h1')`)) return;
  }
  throw new Error(`No cargó ${base + path}: ${await run("location.href + ' ' + document.body?.innerText.slice(0, 140)")}`);
}
async function capture(name, selector) {
  if (selector) await run(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'start',behavior:'instant'})`);
  await new Promise((done) => setTimeout(done, 260));
  const { data } = await call('Page.captureScreenshot', { format: 'png' });
  await writeFile(resolve(output, name + '.png'), Buffer.from(data, 'base64'));
}

const baseline = await serve('../tmp/responsive-v2/baseline');
const updated = await serve('dist');
try {
  await call('Page.enable');
  await call('Page.addScriptToEvaluateOnNewDocument', { source: "localStorage.setItem('bm-notice','1')" });
  const routes = [['catalogo', '/catalogo/especias-y-condimentos'], ['detalle', '/producto/almendra-natural'], ['nosotros', '/nosotros']];
  for (const [width, height] of [[1440,900],[1366,768],[1024,768],[768,1024],[360,780],[375,812],[390,844],[393,852],[414,896],[430,932],[844,390]]) {
    if (argv.some((arg) => arg.startsWith('--width=')) && !argv.includes(`--width=${width}`)) continue;
    const mobile = width <= 768;
    await call('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: mobile || height === 390 });
    await call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    for (const [label, base] of [['antes', baseline.url], ['despues', updated.url]]) {
      if (label === 'antes' && ![1440, 1366, 390].includes(width)) continue;
      if (label === 'antes' && argv.includes('--updated-only')) continue;
      await navigate(base, '/');
      await capture(`${label}-${width}-inicio`);
      await capture(`${label}-${width}-colecciones`, '.collections-section');
      await capture(`${label}-${width}-stand`, '.stand-section');
      await run("document.querySelectorAll('.stand-dots button')[2].click()");
      if (label === 'despues') {
        assert.ok(await run("!!document.querySelector('.stand-slide__copy .stand-ingredients') && !!document.querySelector('.stand-composition img')"));
        await capture(`${label}-${width}-composicion`, '.stand-slide');
        await run("Array.from(document.querySelectorAll('.stand-ingredients button')).find(x=>x.textContent==='Avena').click()");
        assert.ok(await run("document.querySelector('.stand-composition figcaption').textContent.includes('Avena')"));
        await capture(`${label}-${width}-avena`, '.stand-slide');
        await run("Array.from(document.querySelectorAll('.stand-ingredients button')).find(x=>x.textContent==='Almendra natural').click()");
        assert.ok(await run("!!document.querySelector('.stand-composition .stand-thumb img')"));
      }
      await capture(`${label}-${width}-combinacion`, '.stand-section');
      await run("document.querySelector('.featured-section').scrollIntoView({block:'start',behavior:'instant'})");
      await capture(`${label}-${width}-editorial`);
      if (label === 'despues') {
        assert.ok(await run("document.querySelector('.site-header').dataset.scrolled === 'true' && !document.querySelector('.gradual-blur')"));
        assert.equal(await run("getComputedStyle(document.querySelector('.top-scroll-blur')).pointerEvents"), 'none');
        assert.ok(await run('document.documentElement.scrollWidth <= document.documentElement.clientWidth'));
      }
      for (const [name, path] of routes) {
        await navigate(base, path);
        await capture(`${label}-${width}-${name}`);
        if (label === 'antes') continue;
        assert.ok(await run('document.documentElement.scrollWidth <= document.documentElement.clientWidth'));
        if (name === 'catalogo') {
          await run("document.querySelector('.catalog-toolbar').scrollIntoView({block:'start',behavior:'instant'}); document.querySelector('.catalog-filter-toggle').click()");
          await capture(`${label}-${width}-filtros`);
          await run("document.querySelector('[aria-label=\"Cerrar categorías\"]').click()");
          assert.ok(await run("!!document.querySelector('.product-card img[src*=\"/condimentos/\"]')"));
          await run("document.querySelector('.product-media').click()");
          assert.equal(await run("document.querySelector('.product-media').getAttribute('aria-pressed')"), 'true');
        }
        if (name === 'detalle') {
          assert.ok(await run("document.querySelector('output').textContent.includes('1 libra')"));
          await run("Array.from(document.querySelectorAll('.product-presentations__options button')).find(x=>x.textContent.trim()==='½ libra').click()");
          assert.ok(await run("document.querySelector('output').textContent.includes('½ libra')"));
          await capture(`${label}-${width}-precio`, '.product-presentations');
          await run("document.querySelector('.product-detail-media button').click()");
          assert.ok(await run("!!document.querySelector('.image-zoom')"));
          await call('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape' });
          assert.ok(await run("!document.querySelector('.image-zoom')"));
          await run("document.querySelector('.detail-actions .contact-open-button').click()");
          assert.ok(await run("!!document.querySelector('.contact-modal')"));
          await call('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape' });
          assert.ok(await run("!document.querySelector('.contact-modal')"));
          await run("document.querySelector('.product-more > details > summary').click()");
          assert.ok(await run("!!document.querySelector('.product-more > details[open]')"));
          const favorite = await run("document.querySelector('.favorite-button').getAttribute('aria-pressed') === 'true' ? 'false' : 'true'");
          await run("document.querySelector('.favorite-button').click()");
          assert.equal(await run("document.querySelector('.favorite-button').getAttribute('aria-pressed')"), favorite);
          await navigate(base, '/producto/almendra-natural');
          assert.equal(await run("document.querySelector('.favorite-button').getAttribute('aria-pressed')"), favorite);
        }
      }
      if (label === 'despues') {
        await run("document.querySelector('.search-toggle').click()");
        assert.ok(await run("document.activeElement.matches('#site-search-panel input')"));
        await run("document.querySelector('.search-toggle').click()");
        assert.ok(await run("document.querySelector('#site-search-panel').hidden"));
        await capture(`${label}-${width}-buscador-cerrado`);
        const pdf = await fetch(base + '/downloads/frutos-secos-bmnuts.pdf');
        assert.equal(pdf.headers.get('content-type'), 'application/pdf');
      }
    }
    console.log(`Chromium ${width}px verificado`);
  }
} finally {
  socket.close();
  baseline.server.close();
  updated.server.close();
}
