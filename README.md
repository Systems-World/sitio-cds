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
- Animaciones e interacción (mapa de módulos, visor de capturas, cifras): `public/js/movimiento.js` y la
  sección "Movimiento e interacción" de `global.css`
- Mapa de módulos y sus vínculos: `src/components/MapaModulos.astro`
- Capturas de CDS Web: `src/assets/capturas/` (solo datos de prueba: el repositorio es público)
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
  Esa página no la ve nadie, pero no hay que borrarla: con ella Netlify registra el formulario y sus
  campos al publicar. No lleva comentarios porque se publica tal cual.
- La compilación local (`npm run dev`) no ejecuta la función: el envío se prueba en la
  vista previa de Netlify.

## Pruebas automáticas (solo desarrollo)
Playwright (Microsoft) abre el sitio en Chromium, Firefox y WebKit (el motor de Safari) y controla
páginas, enlaces, menú, formulario y animaciones. No forma parte de lo que se publica en `dist`.
- En cada pull request corren solas en GitHub Actions (`.github/workflows/pruebas.yml`).
- En tu PC (Windows), la primera vez: `npm install` y `npx playwright install`. Después:
```
npm run build
npm run pruebas          # todas; una sola: npx playwright test --project=firefox
npm run pruebas:informe  # abre el informe
```
- Los casos están en `pruebas/*.spec.mjs`. Usan datos ficticios y no envían consultas reales.
  El repositorio es público: nunca poner contraseñas ni datos de clientes en las pruebas.

- Si GitHub Actions no las ejecuta, correrlas en la PC antes del merge.

## Animaciones
- Código propio, sin bibliotecas. La política de seguridad (CSP) no permite estilos ni scripts
  dentro del HTML: los estilos van en `global.css` y los scripts en `public/js/`.
- Sin JavaScript la página se ve completa. Con "reducir movimiento" activado en el equipo no hay
  animaciones. Los esquemas tienen un botón para pausarlos y se detienen fuera de pantalla.
- El fundido entre páginas depende del navegador; el que no lo admite cambia de página como siempre.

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

## Estado
- Sitio lanzado el 16/12/2026 en https://www.clavedesoft.com.ar, con los dos interruptores de
  `netlify.toml` en "si". Cada merge a `main` se publica solo.
- 30/12/2026 (PR 4): portada para prospectos, capturas de CDS Web, formulario más corto,
  animaciones y pruebas automáticas.
- Pendiente fuera del código: redirigir clavedesoft.com, todavía en Wix. Ver "Reemplazo del
  sitio Wix" en `docs/operacion-seguridad.md`.
