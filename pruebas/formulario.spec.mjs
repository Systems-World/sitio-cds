// pruebas/formulario.spec.mjs — formulario de contacto con la función real del servidor
// Datos ficticios. La entrega a Netlify Forms se reemplaza en pruebas/servidor.mjs.
import { test, expect } from '@playwright/test';

async function completar(page) {
  await page.goto('/contacto');
  await page.locator('[name=nombre]').fill('Persona de Prueba');
  await page.locator('[name=empresa]').fill('Empresa de Prueba');
  await page.locator('[name=email]').fill('prueba@gmail.com');
  await page.locator('[name=interes]').selectOption({ index: 1 });
  await page.locator('[name=acepto_privacidad]').check();
}
const enviar = (page) => page.getByRole('button', { name: 'Enviar consulta' }).click();

test('se envía sin los datos opcionales y termina en la página de gracias', async ({ page }) => {
  await completar(page);
  await enviar(page);
  await expect(page).toHaveURL(/\/gracias$/, { timeout: 15000 });
});

test('un CUIT inválido frena el envío y uno válido se acepta', async ({ page }) => {
  await completar(page);
  await page.locator('#cuit').fill('30-12345678-0');
  await enviar(page);
  await expect(page).toHaveURL(/\/contacto$/);
  expect(await page.locator('#cuit').evaluate((c) => c.validationMessage)).toContain('CUIT');
  await page.locator('#cuit').fill('20-12345678-6');
  await enviar(page);
  await expect(page).toHaveURL(/\/gracias$/, { timeout: 15000 });
});

test('sin aceptar la política de privacidad no se envía', async ({ page }) => {
  await completar(page);
  await page.locator('[name=acepto_privacidad]').uncheck();
  await enviar(page);
  await expect(page).toHaveURL(/\/contacto$/);
});

test('un error del servidor se muestra y conserva lo escrito', async ({ page }) => {
  await completar(page);
  await page.locator('[name=email]').fill('prueba@mailinator.com'); // correo temporal: lo rechaza el servidor
  await enviar(page);
  await expect(page.locator('#form-estado')).toContainText('correo temporales');
  await expect(page.locator('[name=email]')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('[name=nombre]')).toHaveValue('Persona de Prueba');
});

test('el servidor valida aunque se saltee la página', async ({ request }) => {
  const enviarDirecto = (form) => request.post('/api/contacto', { form, headers: { Accept: 'application/json' } });
  const base = { nombre: 'Persona de Prueba', empresa: 'Empresa de Prueba', email: 'prueba@gmail.com', interes: 'CDS Web', acepto_privacidad: 'si' };
  for (const [campo, valor] of [['nombre', ''], ['cuit', '30-12345678-0'], ['email', 'sin-arroba'], ['interes', 'Otra cosa'], ['acepto_privacidad', '']]) {
    const r = await enviarDirecto({ ...base, [campo]: valor });
    expect(r.status(), campo).toBe(422);
    expect((await r.json()).campo).toBe(campo);
  }
  expect((await request.get('/api/contacto')).status()).toBe(405);
});

test('"Me interesa" llega elegido desde la página del producto', async ({ page }) => {
  await page.goto('/contacto?interes=cds-web');
  await expect(page.locator('[name=interes]')).toHaveValue('CDS Web');
});
