// src/data/indexacion.mjs — decide si los buscadores pueden indexar el sitio en este deploy
//
// Regla: SOLO se indexa cuando se cumplen las dos condiciones a la vez:
//   1. El deploy es el de producción de Netlify (variable CONTEXT = "production").
//      Las vistas previas (deploy-preview), ramas de prueba (branch-deploy) y la
//      compilación local quedan SIEMPRE bloqueadas, sin importar nada más.
//   2. El interruptor de lanzamiento SITIO_INDEXAR vale "si".
//      Se define en netlify.toml, sección [context.production.environment].
//
// Día del lanzamiento: cambiar en netlify.toml SITIO_INDEXAR = "no" por "si".
// Para volver a ocultar el sitio: poner otra vez "no".

const contexto = process.env.CONTEXT ?? 'local';
const leer = (nombre) => (process.env[nombre] ?? 'no').trim().toLowerCase();

// ── Dominio ────────────────────────────────────────────────────────────────
// Dirección definitiva, elegida por GG el 12/12/2026, y dirección de la BETA.
export const DOMINIO_DEFINITIVO = 'https://www.clavedesoft.com.ar';
export const DOMINIO_BETA = 'https://cds-web.com.ar';

// INTERRUPTOR DE DOMINIO (netlify.toml: SITIO_DOMINIO_DEFINITIVO).
//   "no" = BETA: el sitio vive en cds-web.com.ar y NO redirige a ningún otro dominio.
//   "si" = lanzamiento: la dirección principal pasa a ser www.clavedesoft.com.ar y los
//          demás dominios redirigen ahí con 301.
// ¡Ponerlo en "si" SOLO después de apuntar el DNS de clavedesoft.com.ar a Netlify!
// Si se activa mientras clavedesoft.com.ar sigue en Wix, todo el tráfico de
// cds-web.com.ar se iría al sitio viejo.
export const DOMINIO_DEFINITIVO_ACTIVO = contexto === 'production' && leer('SITIO_DOMINIO_DEFINITIVO') === 'si';

// Dirección principal (canónica) de este deploy: canonical, sitemap, robots y Open Graph.
export const DOMINIO = DOMINIO_DEFINITIVO_ACTIVO ? DOMINIO_DEFINITIVO : DOMINIO_BETA;

// Dominios que redirigen con 301 a DOMINIO (cada uno con y sin www), solo con el
// interruptor de dominio en "si". Tienen que estar agregados en Netlify (Domain management).
// En BETA solo se redirige www.cds-web.com.ar a cds-web.com.ar.
export const DOMINIOS_DEL_SITIO = DOMINIO_DEFINITIVO_ACTIVO
  ? ['clavedesoft.com.ar', 'clavedesoft.com', 'systemsworld.com.ar', 'cds-web.com.ar']
  : ['cds-web.com.ar'];

// ── Indexación ─────────────────────────────────────────────────────────────
export const CONTEXTO_NETLIFY = contexto;
export const INDEXAR = contexto === 'production' && leer('SITIO_INDEXAR') === 'si';
