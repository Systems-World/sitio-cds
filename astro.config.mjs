// astro.config.mjs — configuración del sitio Clave de Soft (BETA)
import { defineConfig } from 'astro/config';

export default defineConfig({
  // Cambiar por el dominio definitivo al pasar a producción
  site: 'https://www.clavedesoft.com.ar',
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file', inlineStylesheets: 'never' },
});
