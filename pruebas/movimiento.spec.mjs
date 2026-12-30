// pruebas/movimiento.spec.mjs — animaciones e interacción (public/js/movimiento.js)
import { test, expect } from '@playwright/test';

const modulo = (page, nombre) => page.locator('.m-nodo[role=button]').filter({ hasText: nombre });

test('el mapa resalta un módulo, sus vínculos y los módulos conectados', async ({ page }) => {
  await page.goto('/cds-erp');
  const stock = modulo(page, 'Stock e');
  await stock.click();
  await expect(stock).toHaveAttribute('aria-pressed', 'true');
  await expect(modulo(page, 'Compras e')).not.toHaveClass(/atenuado/);
  await expect(modulo(page, 'Activo fijo')).toHaveClass(/atenuado/);
  await stock.click();
  await expect(stock).toHaveAttribute('aria-pressed', 'false');
});

test('el mapa se maneja con el teclado', async ({ page }) => {
  await page.goto('/cds-erp');
  const tesoreria = modulo(page, 'Tesorería');
  await tesoreria.focus();
  await page.keyboard.press('Enter');
  await expect(tesoreria).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Escape');
  await expect(tesoreria).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('.atenuado')).toHaveCount(0);
});

test('la animación del mapa se pausa, se reanuda y se detiene fuera de pantalla', async ({ page }) => {
  await page.goto('/cds-erp');
  const svg = page.locator('.mapa svg[data-esquema]');
  const detenida = () => svg.evaluate((s) => s.animationsPaused());
  const boton = page.locator('.mapa .boton-pausa');
  // Con el mapa quieto y a la vista: si el clic desplazara la página, el mapa saldría de pantalla y se detendría
  await boton.scrollIntoViewIfNeeded();
  await expect(page.locator('.mapa')).not.toHaveClass(/aparece/);
  await boton.evaluate((b) => b.scrollIntoView({ block: 'end', behavior: 'instant' }));
  await expect.poll(detenida).toBe(false);
  await boton.click();
  await expect(boton).toHaveText('Reanudar animación');
  expect(await detenida()).toBe(true);
  await boton.click();
  await expect.poll(detenida).toBe(false);
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
  await expect.poll(detenida).toBe(true);
});

test('el visor cambia de tablero con clic y con flechas', async ({ page }) => {
  await page.goto('/cds-web');
  const paneles = page.locator('[role=tabpanel]');
  await expect(paneles.filter({ visible: true })).toHaveCount(1);
  await page.getByRole('tab', { name: 'Cobranzas' }).click();
  await expect(paneles.nth(1)).toBeVisible();
  await expect(paneles.nth(0)).toBeHidden();
  await page.getByRole('tab', { name: 'Cobranzas' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Cuentas corrientes' })).toHaveAttribute('aria-selected', 'true');
  await expect(paneles.nth(2)).toBeVisible();
});

test('las cifras terminan en su valor real', async ({ page }) => {
  await page.goto('/');
  await page.locator('.cifras').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  await expect(page.locator('.cifra-valor')).toHaveText(['+30', '+5.000', '300', '450']);
});

test('con movimiento reducido no hay animaciones ni contenido oculto', async ({ browser, baseURL }) => {
  const contexto = await browser.newContext({ baseURL, reducedMotion: 'reduce' });
  const page = await contexto.newPage();
  await page.goto('/');
  await expect(page.locator('.aparece, .sin-linea')).toHaveCount(0);
  await expect(page.locator('.boton-pausa').filter({ visible: true })).toHaveCount(0);
  expect(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length)).toBe(0);
  await contexto.close();
});

test('sin JavaScript se ven todos los contenidos y las tres capturas', async ({ browser, baseURL }) => {
  const contexto = await browser.newContext({ baseURL, javaScriptEnabled: false });
  const page = await contexto.newPage();
  await page.goto('/cds-web');
  for (const captura of await page.locator('.captura').all()) await expect(captura).toBeVisible();
  await expect(page.locator('.captura')).toHaveCount(3);
  await page.goto('/');
  await expect(page.locator('.aparece, .sin-linea')).toHaveCount(0);
  await expect(page.locator('.boton-pausa').filter({ visible: true })).toHaveCount(0);
  await contexto.close();
});
