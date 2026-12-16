import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://btierstudio.com',
  output: 'static',
  vite: {
    build: { sourcemap: true },
    server: {
      allowedHosts: true,
    },
    preview: {
      allowedHosts: true,
    },
  },
});
