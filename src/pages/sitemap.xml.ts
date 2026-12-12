// src/pages/sitemap.xml.ts — genera /sitemap.xml con todas las páginas públicas
//
// Se arma solo a partir de los archivos de src/pages: al agregar una página nueva
// aparece automáticamente. Quedan afuera las páginas de EXCLUIR (no indexables).
import type { APIRoute } from 'astro';
import { execFileSync } from 'node:child_process';
import { DOMINIO } from '../data/indexacion.mjs';

// Fecha de última modificación de cada página (SEO2): la del último commit que tocó
// su archivo en git. Si git no está disponible, se usa la fecha de compilación.
const hoy = new Date().toISOString().slice(0, 10);
function ultimaModificacion(nombre: string): string {
  try {
    const fecha = execFileSync('git', ['log', '-1', '--format=%cs', '--', `src/pages/${nombre}.astro`], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    return /^\d{4}-\d{2}-\d{2}$/.test(fecha) ? fecha : hoy;
  } catch {
    return hoy;
  }
}

const EXCLUIR = ['404', 'gracias'];

const archivos = Object.keys(import.meta.glob('./*.astro'));

const rutas = archivos
  .map((a) => a.replace(/^\.\//, '').replace(/\.astro$/, ''))
  .filter((nombre) => !EXCLUIR.includes(nombre))
  .map((nombre) => ({ ruta: nombre === 'index' ? '/' : `/${nombre}`, lastmod: ultimaModificacion(nombre) }))
  .sort((a, b) => (a.ruta === '/' ? -1 : b.ruta === '/' ? 1 : a.ruta.localeCompare(b.ruta)));

export const GET: APIRoute = () => {
  const urls = rutas
    .map((r) => `  <url>\n    <loc>${DOMINIO}${r.ruta}</loc>\n    <lastmod>${r.lastmod}</lastmod>\n  </url>`)
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
