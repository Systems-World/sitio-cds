// netlify/functions/medicion.mjs — recibe y muestra la medición de clics
//
//   POST /api/medicion  Suma 1 a una acción de la lista (src/data/medicion.mjs).
//   GET  /api/medicion  Informe de 7 y 30 días. Pide usuario (cualquiera) y contraseña:
//                       la de la variable MEDICION_CLAVE, que se carga en Netlify.
//                       Sin esa variable, o con menos de 12 caracteres, no se muestra.
import { createHash, timingSafeEqual } from 'node:crypto';
import { ACCIONES } from '../../src/data/medicion.mjs';
import { sumar, totales } from '../lib/contador.mjs';

export const config = {
  path: '/api/medicion',
  // Límite por visitante: frena envíos masivos y pruebas de contraseña
  rateLimit: { windowLimit: 30, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};

const LARGO_MINIMO_CLAVE = 12;
const SIN_CACHE = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' };
const vacia = (estado, extra = {}) => new Response(null, { status: estado, headers: { ...SIN_CACHE, ...extra } });
const resumen = (texto) => createHash('sha256').update(texto).digest();

function claveCorrecta(req, clave) {
  const [tipo, valor] = (req.headers.get('authorization') || '').split(' ');
  if (tipo !== 'Basic' || !valor) return false;
  const texto = Buffer.from(valor, 'base64').toString('utf8');
  const recibida = texto.slice(texto.indexOf(':') + 1);
  return timingSafeEqual(resumen(recibida), resumen(clave));
}

async function informe(contexto) {
  const [semana, mes] = await Promise.all([totales(7, contexto), totales(30, contexto)]);
  const filas = Object.entries(ACCIONES)
    .map(([id, nombre]) => `<tr><td>${nombre}</td><td>${semana[id] || 0}</td><td>${mes[id] || 0}</td></tr>`).join('');
  const html = `<!doctype html><html lang="es-AR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Medición del sitio | Clave de Soft</title></head><body><main><h1>Medición del sitio</h1><p>Totales, incluido el día de hoy (hora de Buenos Aires).</p><table border="1" cellpadding="8"><thead><tr><th>Acción</th><th>Últimos 7 días</th><th>Últimos 30 días</th></tr></thead><tbody>${filas}</tbody></table></main></body></html>`;
  return new Response(html, { headers: { ...SIN_CACHE, 'Content-Type': 'text/html; charset=utf-8' } });
}

export default async (req, context) => {
  const contexto = context?.deploy?.context;
  try {
    if (req.method === 'POST') {
      if (req.headers.get('origin') !== new URL(req.url).origin) return vacia(403);
      if (Number(req.headers.get('content-length')) > 64) return vacia(413);
      const accion = (await req.text()).trim();
      // "consulta-enviada" la suma solo el servidor, al recibir una consulta válida
      if (!Object.hasOwn(ACCIONES, accion) || accion === 'consulta-enviada') return vacia(400);
      await sumar(accion, contexto);
      return vacia(204);
    }
    if (req.method === 'GET') {
      const clave = process.env.MEDICION_CLAVE || '';
      if (clave.length < LARGO_MINIMO_CLAVE) return vacia(404);
      if (!claveCorrecta(req, clave)) return vacia(401, { 'WWW-Authenticate': 'Basic realm="Medicion", charset="UTF-8"' });
      return await informe(contexto);
    }
    return vacia(405, { Allow: 'GET, POST' });
  } catch (e) {
    console.error('medicion: error', e);
    return vacia(500);
  }
};
