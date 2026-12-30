// pruebas/servidor.mjs — servidor local SOLO para las pruebas (no se publica)
// Sirve dist/ como Netlify: direcciones sin .html, la política de seguridad (CSP) de
// netlify.toml y la función real del formulario. La entrega a Netlify Forms llega a este
// mismo servidor, que la descarta: ninguna prueba envía consultas reales.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import contacto from '../netlify/functions/contacto.mjs';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(RAIZ, 'dist');
const PUERTO = 4329;
const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8' };

const toml = await readFile(path.join(RAIZ, 'netlify.toml'), 'utf8');
const politica = toml.match(/Content-Security-Policy\s*=\s*"([^"]+)"/);
if (!politica) throw new Error('No se encontró Content-Security-Policy en netlify.toml');
// El servidor de pruebas usa http: esta directiva lo dejaría sin estilos en WebKit
const CSP = politica[1].replace(/;?\s*upgrade-insecure-requests/, '');

async function leer(ruta) {
  for (const candidata of ruta.endsWith('/') ? [`${ruta}index.html`] : [ruta, `${ruta}.html`]) {
    const archivo = path.join(DIST, path.normalize(candidata));
    if (!archivo.startsWith(DIST + path.sep)) continue;
    try { return { archivo, datos: await readFile(archivo) }; } catch { /* probar la siguiente */ }
  }
  return null;
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PUERTO}`);
  if (url.pathname === '/api/contacto') {
    const partes = [];
    for await (const p of req) partes.push(p);
    const r = await contacto(new Request(url, {
      method: req.method, headers: req.headers, body: req.method === 'POST' ? Buffer.concat(partes) : undefined,
    }));
    res.writeHead(r.status, Object.fromEntries(r.headers));
    res.end(Buffer.from(await r.arrayBuffer()));
    return;
  }
  if (req.method === 'POST') { req.resume(); res.writeHead(200); res.end(); return; } // reemplaza a Netlify Forms
  const hallado = await leer(decodeURIComponent(url.pathname));
  const pagina = hallado || await leer('/404');
  res.writeHead(hallado ? 200 : 404, {
    'Content-Type': TIPOS[path.extname(pagina?.archivo ?? '')] ?? 'application/octet-stream',
    'Content-Security-Policy': CSP,
  });
  res.end(pagina?.datos);
}).listen(PUERTO, 'localhost', () => console.log(`Servidor de pruebas en http://localhost:${PUERTO}`));
