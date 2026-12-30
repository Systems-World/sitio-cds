# Sitio Clave de Soft (www.clavedesoft.com.ar)

Sitio estático hecho con Astro 7 y publicado en Netlify (plan Free).

## Requisitos (Windows)
- Node.js 22 LTS (https://nodejs.org) y Git for Windows.
- Editor recomendado: Visual Studio Code (Visual Studio 2022 no aporta para un sitio Astro).

## Trabajar en tu PC
```
npm install
npm run dev      # http://localhost:4321
npm run build    # genera la carpeta dist
```

## Dónde cambiar cada cosa
- Datos de contacto, cifras y lista de clientes: `src/data/sitio.ts`
- Logos de clientes: archivos en `src/assets/clientes/` (PNG o JPG; Astro los convierte solo a WebP
  en el tamaño justo). Para agregar un cliente: copiar el logo ahí y sumarlo a `CLIENTES` en `sitio.ts`.
- Logos de marca que se muestran en el sitio: `src/assets/marca/`. Los de `public/img/marca/` quedan
  solo para los datos estructurados de Google (dirección fija).
- Textos de cada página, título y descripción para buscadores: `src/pages/*.astro` (atributos `titulo` y `descripcion` de `<Base>`)
- Colores y estilos: `src/styles/global.css`
- Encabezado, pie, metadatos, canonical, Open Graph y datos estructurados: `src/layouts/Base.astro`
- Seguridad, redirecciones e interruptor de lanzamiento: `netlify.toml`
- Imagen que se ve al compartir un enlace: `public/img/og/compartir.png` (1200 x 630)
- Política de privacidad y términos de uso: `src/pages/privacidad.astro` y `src/pages/terminos.astro`

## Formulario de contacto
- El formulario de `/contacto` envía a `/api/contacto` (`netlify/functions/contacto.mjs`),
  que valida en el servidor (CUIT si se informa, email con dominio que recibe correo, listas, largos,
  campo trampa) y recién entonces entrega la consulta a Netlify Forms.
- Opciones de las listas y largos máximos: `src/data/formulario.mjs` (los usan el
  formulario y el servidor). Si se agrega un campo, sumarlo también en
  `public/formularios/contacto.html` (declaración para Netlify Forms).
- La compilación local (`npm run dev`) no ejecuta la función: el envío se prueba en la
  vista previa de Netlify.

## Medición de clics (sin cookies)
- Cuenta clics en los botones de demo y WhatsApp, y consultas enviadas. Guarda solo totales por día.
- Lista de acciones: `src/data/medicion.mjs`. Para medir un botón nuevo, sumarlo ahí y poner
  `data-medir="accion"` en el enlace.
- Recepción e informe: `netlify/functions/medicion.mjs`. Almacenamiento: Netlify Blobs
  (`netlify/lib/contador.mjs`); las vistas previas cuentan aparte de producción.
- Cómo ver el informe: `docs/operacion-seguridad.md`, "Medición de clics".

## Seguridad y tareas operativas
Ver `docs/operacion-seguridad.md`: accesos, borrado periódico de consultas, bajas de
comunicaciones, correo del dominio (SPF/DMARC), HSTS preload y revisión legal.

## Indexación en buscadores
- Regla en `src/data/indexacion.mjs`: solo se indexa el deploy de producción
  de Netlify cuando `SITIO_INDEXAR = "si"` en `netlify.toml`
  (sección `[context.production.environment]`).
- Vistas previas (deploy previews), ramas de prueba y compilación local: siempre `noindex`.
- `robots.txt` y `sitemap.xml` se generan solos (`src/pages/robots.txt.ts`, `src/pages/sitemap.xml.ts`).
  Una página nueva en `src/pages` entra sola al sitemap; para excluirla, agregarla a `EXCLUIR`
  en `sitemap.xml.ts` y pasar `indexable={false}` a `<Base>`.
- Dirección única de cada página: `https://www.clavedesoft.com.ar/pagina` (sin `.html`, sin barra final).
  clavedesoft.com, clavedesoft.com.ar, systemsworld.com.ar y cds-web.com.ar (con y sin www) redirigen ahí.
  Las variantes redirigen con 301 (reglas generadas en `astro.config.mjs`).

## Día del lanzamiento
Ver el paso a paso en `docs/operacion-seguridad.md` ("Reemplazo del sitio Wix"). Resumen:
1. Agregar los dominios en Netlify y apuntar su DNS (sin tocar el correo).
2. Con el DNS ya en Netlify, en `netlify.toml` poner `SITIO_DOMINIO_DEFINITIVO = "si"` y
   `SITIO_INDEXAR = "si"`, y publicar (merge a `main`).
3. Alta en Google Search Console, cambio de dirección y envío del sitemap.

## Pendientes fuera del código
- Si se decide migrar desde Wix: cargar redirecciones 301 desde las URLs del sitio anterior en `netlify.toml`.
