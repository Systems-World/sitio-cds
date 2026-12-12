// src/pages/robots.txt.ts — genera /robots.txt según el contexto de Netlify
//
// Producción con el interruptor de lanzamiento en "si": permite todo y declara el sitemap.
// Cualquier otro caso (BETA, vistas previas, ramas, local): permite el rastreo para que
// los buscadores lean la marca "noindex" de cada página y NO la indexen. Bloquear el
// rastreo con "Disallow" impediría que vean el "noindex" (recomendación de Google).
import type { APIRoute } from 'astro';
import { DOMINIO, INDEXAR } from '../data/indexacion.mjs';

export const GET: APIRoute = () => {
  const contenido = INDEXAR
    ? `User-agent: *\nAllow: /\n\nSitemap: ${DOMINIO}/sitemap.xml\n`
    : `# Sitio no indexable: cada página y archivo lleva la marca noindex\nUser-agent: *\nAllow: /\n`;
  return new Response(contenido, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
