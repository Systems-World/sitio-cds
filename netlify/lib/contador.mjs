// netlify/lib/contador.mjs — suma y lee totales diarios en Netlify Blobs
//
// Cada total es un registro "AAAA-MM-DD/accion" con { n }. Producción y vistas previas
// usan almacenes distintos, para que las pruebas no alteren los números reales.
import { getStore } from '@netlify/blobs';

const almacen = (contexto) =>
  getStore({ name: contexto === 'production' ? 'medicion' : 'medicion-pruebas', consistency: 'strong' });

export function fechaArgentina(cuando = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' }).format(cuando);
}

// Si dos visitas suman a la vez, el registro cambió entre la lectura y la escritura:
// la escritura condicional lo detecta y se reintenta, sin perder ninguna suma.
export async function sumar(accion, contexto) {
  const store = almacen(contexto);
  const clave = `${fechaArgentina()}/${accion}`;
  for (let intento = 0; intento < 5; intento++) {
    const actual = await store.getWithMetadata(clave, { type: 'json' });
    const { modified } = actual
      ? await store.setJSON(clave, { n: (Number(actual.data?.n) || 0) + 1 }, { onlyIfMatch: actual.etag })
      : await store.setJSON(clave, { n: 1 }, { onlyIfNew: true });
    if (modified) return true;
    await new Promise((r) => setTimeout(r, 20 + Math.random() * 80));
  }
  return false;
}

// Totales por acción de los últimos días: { accion: n }
export async function totales(dias, contexto) {
  const store = almacen(contexto);
  const fechas = Array.from({ length: dias }, (_, i) => fechaArgentina(new Date(Date.now() - i * 86400000)));
  const suma = {};
  await Promise.all(fechas.map(async (fecha) => {
    const { blobs } = await store.list({ prefix: `${fecha}/` });
    await Promise.all(blobs.map(async ({ key }) => {
      const dato = await store.get(key, { type: 'json' });
      const accion = key.slice(fecha.length + 1);
      suma[accion] = (suma[accion] || 0) + (Number(dato?.n) || 0);
    }));
  }));
  return suma;
}
