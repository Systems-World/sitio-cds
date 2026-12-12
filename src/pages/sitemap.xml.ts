// src/pages/sitemap.xml.ts — genera /sitemap.xml con todas las páginas públicas
//
// Se arma solo a partir de los archivos de src/pages: al agregar una página nueva
// aparece automáticamente. Quedan afuera las páginas de EXCLUIR (no indexables).
import type { APIRoute } from 'astro';
import { DOMINIO } from '../data/indexacion.mjs';

const EXCLUIR = ['404', 'gracias'];

const archivos = Object.keys(import.meta.glob('./*.astro'));

const rutas = archivos
  .map((a) => a.replace(/^\.\//, '').replace(/\.astro$/, ''))
  .filter((nombre) => !EXCLUIR.includes(nombre))
  .map((nombre) => (nombre === 'index' ? '/' : `/${nombre}`))
  .sort((a, b) => (a === '/' ? -1 : b === '/' ? 1 : a.localeCompare(b)));

export const GET: APIRoute = () => {
  const urls = rutas.map((r) => `  <url>\n    <loc>${DOMINIO}${r}</loc>\n  </url>`).join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
