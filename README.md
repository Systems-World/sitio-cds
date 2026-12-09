# Sitio Clave de Soft — BETA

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
- Textos de cada página: `src/pages/*.astro`
- Colores y estilos: `src/styles/global.css`
- Seguridad, noindex de la BETA y redirecciones: `netlify.toml`

## Antes de pasar a producción
- Quitar `X-Robots-Tag` en `netlify.toml` y cambiar `public/robots.txt`.
- Revisión legal de `src/pages/privacidad.astro`.
- Cargar las redirecciones 301 desde las URLs del sitio Wix.
