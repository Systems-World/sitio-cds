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

// Dirección principal (canónica) del sitio. Para cambiarla, modificar SOLO esta línea:
// canonical, sitemap, robots y redirecciones se actualizan solos en la compilación.
export const DOMINIO = 'https://www.clavedesoft.com.ar'; // elegido por GG el 12/12/2026

// Todos los dominios que apuntan a este sitio (sin https ni www). Cada uno, y su
// variante con www, redirige con 301 a DOMINIO, conservando la página pedida.
// Los dominios tienen que estar agregados en Netlify (Domain management).
export const DOMINIOS_DEL_SITIO = ['clavedesoft.com.ar', 'clavedesoft.com', 'systemsworld.com.ar', 'cds-web.com.ar'];

const contexto = process.env.CONTEXT ?? 'local';
const interruptor = (process.env.SITIO_INDEXAR ?? 'no').trim().toLowerCase();

export const CONTEXTO_NETLIFY = contexto;
export const INDEXAR = contexto === 'production' && interruptor === 'si';
