// @vitest-environment jsdom
import React, { act } from 'react';
import { readFileSync } from 'node:fs';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import { getPublishedProducts, searchProducts } from './catalog';
import { condimentImages } from './data/condimentImages';
import { FeaturedStandCarousel, getStandSlides } from './components/editorial';
import { Header } from './main';

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const root = createRoot(document.body.appendChild(document.createElement('div')));
afterEach(() => {
  act(() => root.render(null));
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('integra 66 WebP cuadrados por identidad y conserva la ruta y búsqueda histórica de Nuez', () => {
  const products = getPublishedProducts();
  expect(products).toHaveLength(345);
  expect(Object.keys(condimentImages)).toHaveLength(66);
  for (const [id, image] of Object.entries(condimentImages)) {
    const product = products.find((item) => item.id === id);
    expect(product?.slug).toBe(image.slug);
    expect(product?.images).toEqual([image.src]);
    const file = readFileSync(`public${image.src}`);
    expect(file.toString('ascii', 0, 4)).toBe('RIFF');
    expect(file.toString('ascii', 8, 12)).toBe('WEBP');
    expect(file.toString('ascii', 12, 16)).toBe('VP8 ');
    const width = file.readUInt16LE(26) & 0x3fff;
    const height = file.readUInt16LE(28) & 0x3fff;
    expect(width).toBeGreaterThan(0);
    expect(width).toBe(height);
  }
  expect(searchProducts(products, 'nuez común')).toContainEqual(expect.objectContaining({ id: 'BMN-007', name: 'Nuez', slug: 'nuez-comun' }));
  const ginger = products.find((item) => item.id === 'BMN26-9a02ac53fe9c');
  expect(ginger).toMatchObject({
    slug: 'caramelos-de-jengibre-coco',
    name: 'Caramelos de Jengibre',
    approvedPriceCents: 15,
    variants: [expect.objectContaining({ id: 'VAR-a520849d7542', name: 'Caramelos de Jengibre' })],
  });
  expect(searchProducts(products, 'coco')).not.toContain(ginger);
});

it('cierra el buscador con lupa, Escape, clic fuera, envío y sugerencia', () => {
  function Location() {
    const location = useLocation();
    return <output>{location.pathname}{location.search}</output>;
  }
  act(() => root.render(<MemoryRouter><Header /><Location /></MemoryRouter>));
  const toggle = document.querySelector<HTMLButtonElement>('.search-toggle')!;
  const input = document.querySelector<HTMLInputElement>('#site-search-panel input')!;
  const form = input.form!;
  const click = (node: HTMLElement) => act(() => node.click());
  const open = () => {
    click(toggle);
    expect(form.hidden).toBe(false);
    expect(document.activeElement).toBe(input);
  };
  open();
  click(toggle);
  expect(form.hidden).toBe(true);
  open();
  act(() => input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
  expect(form.hidden).toBe(true);
  open();
  act(() => document.body.dispatchEvent(new Event('pointerdown', { bubbles: true })));
  expect(form.hidden).toBe(true);
  open();
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(input, 'almendra');
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  act(() => form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
  expect(form.hidden).toBe(true);
  expect(document.querySelector('output')?.textContent).toBe('/catalogo?q=almendra');
  open();
  click(form.querySelector<HTMLAnchorElement>('a[href="/producto/almendra-natural"]')!);
  expect(form.hidden).toBe(true);
  expect(document.querySelector('output')?.textContent).toBe('/producto/almendra-natural');
});

it('avanza a los seis segundos si está visible y pausa al seleccionar un ingrediente', () => {
  vi.useFakeTimers();
  let onIntersect: IntersectionObserverCallback;
  vi.stubGlobal('IntersectionObserver', class {
    constructor(callback: IntersectionObserverCallback) { onIntersect = callback; }
    observe() {}
    disconnect() {}
  });
  const slides = getStandSlides();
  act(() => root.render(<MemoryRouter><FeaturedStandCarousel slides={slides} onContact={() => {}} /></MemoryRouter>));
  const current = () => document.querySelector('.stand-dots [aria-current="true"]')?.getAttribute('aria-label');
  const first = current();
  act(() => vi.advanceTimersByTime(6000));
  expect(current()).toBe(first);
  act(() => onIntersect([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver));
  act(() => vi.advanceTimersByTime(6000));
  expect(current()).not.toBe(first);
  act(() => document.querySelector<HTMLButtonElement>('[aria-label="Ver diapositiva siguiente"]')!.click());
  const ingredient = [...document.querySelectorAll<HTMLButtonElement>('.stand-ingredients button')].find((button) => button.textContent === 'Avena')!;
  expect(document.querySelector('.stand-slide__copy .stand-ingredients')).not.toBeNull();
  expect(document.querySelector('.stand-composition img')?.getAttribute('src')).toContain('stand-desayuno-cremoso');
  act(() => ingredient.click());
  expect(document.querySelector('.stand-composition figcaption')?.textContent).toContain('Avena');
  expect(document.querySelector('.stand-composition figcaption')?.textContent).toContain('Fotografía del producto próximamente');
  const selected = current();
  act(() => vi.advanceTimersByTime(12000));
  expect(current()).toBe(selected);
});

it('resuelve un stand vacío o de una sola diapositiva', () => {
  act(() => root.render(<MemoryRouter><FeaturedStandCarousel slides={[]} onContact={() => {}} /></MemoryRouter>));
  expect(document.querySelector('.stand-section')).toBeNull();
  act(() => root.render(<MemoryRouter><FeaturedStandCarousel slides={getStandSlides().slice(0, 1)} onContact={() => {}} /></MemoryRouter>));
  expect(document.querySelector('.stand-slide')).not.toBeNull();
  expect(document.querySelector('.stand-dots')).toBeNull();
});

it('mantiene el stand quieto al preferir movimiento reducido', () => {
  vi.useFakeTimers();
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  vi.stubGlobal('IntersectionObserver', class {
    constructor(private callback: IntersectionObserverCallback) {}
    observe() { this.callback([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver); }
    disconnect() {}
  });
  act(() => root.render(<MemoryRouter><FeaturedStandCarousel onContact={() => {}} /></MemoryRouter>));
  const first = document.querySelector('.stand-dots [aria-current="true"]');
  expect(document.querySelector<HTMLButtonElement>('.stand-play')?.disabled).toBe(true);
  act(() => vi.advanceTimersByTime(18000));
  expect(document.querySelector('.stand-dots [aria-current="true"]')).toBe(first);
});
