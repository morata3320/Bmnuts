/* global console, document, getComputedStyle, localStorage, process */
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { preview } from 'vite';

const { webkit } = await import(process.env.BM_PLAYWRIGHT_MODULE);
const output = '../tmp/responsive-v2/webkit-capturas';
await mkdir(output, { recursive: true });
const server = await preview({ preview: { host: '127.0.0.1', port: 4189, strictPort: true } });
let browser;
try {
  browser = await webkit.launch();
  for (const [width, height] of [[360,780],[375,812],[390,844],[393,852],[414,896],[430,932],[844,390]]) {
    const page = await browser.newPage({ viewport: { width, height }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
    await page.addInitScript(() => localStorage.setItem('bm-notice', '1'));
    const open = (path) => page.goto('http://127.0.0.1:4189' + path);
    const capture = (name) => page.screenshot({ path: `${output}/${width}-${name}.png` });
    await open('/');
    await page.locator('.hero-gallery img').evaluate((image) => image.decode());
    assert.equal(await page.locator('.site-header').getAttribute('data-scrolled'), 'false');
    await capture('inicio');
    const header = await page.locator('.site-header').boundingBox();
    const search = await page.locator('.search-toggle').boundingBox();
    const menu = await page.locator('.menu-button').boundingBox();
    assert.ok(header.height <= 60 && Math.abs(search.y - menu.y) < 2);
    await page.locator('.menu-button').click();
    assert.ok(await page.getByRole('navigation', { name: 'Navegación principal' }).isVisible());
    await page.keyboard.press('Escape');
    await page.locator('.search-toggle').click();
    await page.getByRole('textbox', { name: 'Buscar productos' }).fill('almendra');
    await capture('busqueda');
    await page.keyboard.press('Escape');
    await page.locator('.collections-section').evaluate((node) => node.scrollIntoView({ block: 'start' }));
    await capture('colecciones');
    await page.locator('.stand-slide').evaluate((node) => node.scrollIntoView({ block: 'start' }));
    await capture('afiche');
    await page.getByRole('button', { name: /Ir a diapositiva .*Desayuno cremoso/ }).click();
    await page.locator('.stand-ingredients button').filter({ hasText: /^Avena$/ }).click();
    assert.match(await page.locator('.stand-composition figcaption').innerText(), /Fotografía del producto próximamente/);
    await capture('avena');
    await page.locator('.stand-ingredients button').filter({ hasText: /^Almendra natural$/ }).click();
    await page.locator('.stand-composition img').evaluate((image) => image.decode());
    await capture('almendra');
    await page.locator('.featured-section').evaluate((node) => node.scrollIntoView({ block: 'start' }));
    await page.waitForFunction(() => document.querySelector('.site-header').dataset.scrolled === 'true');
    assert.equal(await page.locator('.gradual-blur').count(), 0);
    assert.equal(await page.locator('.top-scroll-blur').evaluate((node) => getComputedStyle(node).pointerEvents), 'none');
    await capture('blur-superior');
    await open('/producto/almendra-natural');
    assert.match(await page.locator('.product-detail-copy .product-more').innerText(), /Propiedades nutricionales/);
    assert.match(await page.locator('output').innerText(), /1 libra/);
    await page.getByRole('button', { name: '½ libra', exact: true }).click();
    assert.match(await page.locator('output').innerText(), /½ libra/);
    await capture('precio');
    await open('/catalogo');
    await page.getByRole('button', { name: 'Categorías', exact: true }).click();
    await page.getByRole('button', { name: 'Todos los productos', exact: true }).waitFor({ state: 'visible' });
    await page.locator('.catalog-filters').evaluate((panel) => { panel.scrollTop = 0; });
    await capture('filtros');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
    await page.close();
    console.log(`WebKit ${width}×${height} correcto`);
  }
} finally {
  await browser?.close();
  server.httpServer.close();
}
