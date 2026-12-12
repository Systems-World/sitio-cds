// astro.config.mjs — configuración del sitio Clave de Soft
import { defineConfig } from 'astro/config';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { DOMINIO, DOMINIOS_DEL_SITIO, INDEXAR, CONTEXTO_NETLIFY } from './src/data/indexacion.mjs';

// Genera, al terminar la compilación, dos archivos de configuración de Netlify:
//  - _redirects: cada página con ".html" o con barra final redirige (301) a su
//    dirección única, sin ".html" y sin barra. Se actualiza solo al agregar páginas.
//  - _headers: si el deploy NO debe indexarse, agrega "X-Robots-Tag: noindex"
//    a todas las respuestas (páginas, imágenes y archivos).
function configuracionNetlify() {
  return {
    name: 'cds-configuracion-netlify',
    hooks: {
      'astro:build:done': async ({ dir, pages, logger }) => {
        const salida = fileURLToPath(dir);
        const reglas = ['# Generado por astro.config.mjs: no editar a mano'];
        // 1) Dominio único: todos los dominios y sus www van a la dirección principal (SEO1)
        const principal = new URL(DOMINIO).host;
        for (const d of DOMINIOS_DEL_SITIO) {
          for (const host of [d, `www.${d}`]) {
            if (host === principal) continue;
            reglas.push(`https://${host}/*  ${DOMINIO}/:splat  301!`);
            reglas.push(`http://${host}/*  ${DOMINIO}/:splat  301!`);
          }
        }
        // 2) Dirección limpia de cada página
        reglas.push('/index.html  /  301!');
        for (const { pathname } of pages) {
          const ruta = pathname.replace(/^\/+|\/+$/g, '');
          if (!ruta || ruta === '404' || ruta === 'index') continue;
          reglas.push(`/${ruta}.html  /${ruta}  301!`);
          reglas.push(`/${ruta}/  /${ruta}  301`);
        }
        await writeFile(`${salida}_redirects`, reglas.join('\n') + '\n', 'utf8');

        const cabeceras = INDEXAR
          ? '# Generado por astro.config.mjs: deploy indexable\n'
          : '# Generado por astro.config.mjs: deploy NO indexable\n/*\n  X-Robots-Tag: noindex, nofollow\n';
        await writeFile(`${salida}_headers`, cabeceras, 'utf8');

        logger.info(`Contexto Netlify: ${CONTEXTO_NETLIFY} | Dominio principal: ${DOMINIO} | Indexación: ${INDEXAR ? 'HABILITADA' : 'BLOQUEADA'}`);
      },
    },
  };
}

export default defineConfig({
  // Dominio principal (www.clavedesoft.com.ar), sin barra final: ver src/data/indexacion.mjs
  site: DOMINIO,
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file', inlineStylesheets: 'never' },
  integrations: [configuracionNetlify()],
});
