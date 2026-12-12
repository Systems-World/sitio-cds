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

export const DOMINIO = 'https://cds-web.com.ar';

const contexto = process.env.CONTEXT ?? 'local';
const interruptor = (process.env.SITIO_INDEXAR ?? 'no').trim().toLowerCase();

export const CONTEXTO_NETLIFY = contexto;
export const INDEXAR = contexto === 'production' && interruptor === 'si';
