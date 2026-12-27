import { defineConfig } from 'astro/config';
import { SITE_URL } from './src/config/urls.mjs';

export default defineConfig({
  site: SITE_URL,
  output: 'static',
  trailingSlash: 'ignore',
  build: {
    inlineStylesheets: 'auto',
  },
});
