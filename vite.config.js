import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  base: '/',
  root: './',
  publicDir: 'public',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        browse: resolve(__dirname, 'browse-venues.html'),
        'browse-clean': resolve(__dirname, 'browse-venues-clean.html'),
        services: resolve(__dirname, 'services.html'),
        'list-venue': resolve(__dirname, 'list-your-venue.html'),
        'venue-details': resolve(__dirname, 'venue-details.html'),
        signup: resolve(__dirname, 'signup.html')
      }
    }
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    open: true,
    port: 3000,
    open: true
  }
});
