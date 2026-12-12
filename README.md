# Sitio Clave de Soft (cds-web.com.ar)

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
- Datos de contacto, cifras y logos de clientes: `src/data/sitio.ts`
- Textos de cada página, título y descripción para buscadores: `src/pages/*.astro` (atributos `titulo` y `descripcion` de `<Base>`)
- Colores y estilos: `src/styles/global.css`
- Encabezado, pie, metadatos, canonical, Open Graph y datos estructurados: `src/layouts/Base.astro`
- Seguridad, redirecciones e interruptor de lanzamiento: `netlify.toml`
- Imagen que se ve al compartir un enlace: `public/img/og/compartir.png` (1200 x 630)

## Indexación en buscadores
- Regla en `src/data/indexacion.mjs`: solo se indexa el deploy de producción
  de Netlify cuando `SITIO_INDEXAR = "si"` en `netlify.toml`
  (sección `[context.production.environment]`).
- Vistas previas (deploy previews), ramas de prueba y compilación local: siempre `noindex`.
- `robots.txt` y `sitemap.xml` se generan solos (`src/pages/robots.txt.ts`, `src/pages/sitemap.xml.ts`).
  Una página nueva en `src/pages` entra sola al sitemap; para excluirla, agregarla a `EXCLUIR`
  en `sitemap.xml.ts` y pasar `indexable={false}` a `<Base>`.
- Dirección única de cada página: `https://cds-web.com.ar/pagina` (sin www, sin `.html`, sin barra final).
  Las variantes redirigen con 301 (reglas generadas en `astro.config.mjs`).

## Día del lanzamiento
1. En `netlify.toml` cambiar `SITIO_INDEXAR = "no"` por `SITIO_INDEXAR = "si"`.
2. Publicar (merge a `main`). Netlify compila y el sitio queda indexable.
3. Alta en Google Search Console y envío del sitemap.

## Pendientes fuera del código
- Si se decide migrar desde Wix: cargar redirecciones 301 desde las URLs del sitio anterior en `netlify.toml`.
