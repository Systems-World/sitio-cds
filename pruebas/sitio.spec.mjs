// pruebas/sitio.spec.mjs — páginas, menú y enlaces internos
import { test, expect } from '@playwright/test';

const PAGINAS = ['/', '/cds-web', '/cds-erp', '/nomina-sap-b1', '/contacto', '/privacidad', '/terminos'];

for (const ruta of PAGINAS) {
  test(`${ruta} abre sin errores ni desborde, y todo su contenido aparece`, async ({ page }) => {
    const errores = [];
    page.on('pageerror', (e) => errores.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); }); // incluye bloqueos de la CSP
    const respuesta = await page.goto(ruta);
    expect(respuesta.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 300) {
        window.scrollTo({ top: y, behavior: 'instant' });
        await new Promise((r) => setTimeout(r, 50));
      }
    });
    await expect(page.locator('.aparece, .sin-linea')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    expect(errores).toEqual([]);
  });
}

test('los enlaces internos llevan a páginas y secciones que existen', async ({ page, request }) => {
  const destinos = new Set();
  for (const ruta of PAGINAS) {
    await page.goto(ruta);
    for (const href of await page.locator('a[href]').evaluateAll((l) => l.map((a) => a.href))) {
      if (href.startsWith('http://localhost')) destinos.add(href);
    }
  }
  for (const destino of destinos) {
    const url = new URL(destino);
    const r = await request.get(url.pathname);
    expect(r.status(), destino).toBe(200);
    if (url.hash) expect(await r.text(), destino).toContain(`id="${url.hash.slice(1)}"`);
  }
});

test('una dirección inexistente muestra la página 404', async ({ page }) => {
  const r = await page.goto('/no-existe');
  expect(r.status()).toBe(404);
  await expect(page.locator('h1')).toBeVisible();
});

test('el menú lleva a CDS ERP', async ({ page }) => {
  await page.goto('/');
  const movil = page.locator('.menu-movil summary');
  if (await movil.isVisible()) {
    await movil.click();
    await page.locator('.menu-movil nav').getByRole('link', { name: 'CDS ERP' }).click();
  } else {
    await page.locator('.menu').getByRole('link', { name: 'CDS ERP' }).click();
  }
  await expect(page).toHaveURL(/\/cds-erp$/);
});
