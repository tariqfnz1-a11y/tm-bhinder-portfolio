import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      // Serve root static files cleanly during dev & copy into dist/ for
      // GitHub Pages / production preview compatibility.
      {
        name: 'serve-static-portfolio',
        apply: 'serve',
        configureServer(server) {
          server.middlewares.use((req, res, next) => {
            const urlPath = (req.url || '').split('?')[0];
            if (
              urlPath === '/style.css' ||
              urlPath === '/script.js' ||
              urlPath === '/sitemap.xml' ||
              urlPath === '/robots.txt' ||
              urlPath.startsWith('/assets/')
            ) {
              const target = path.resolve(__dirname, '.' + urlPath);
              if (fs.existsSync(target) && fs.statSync(target).isFile()) {
                const ext = path.extname(target).toLowerCase();
                const mimeMap: Record<string, string> = {
                  '.css': 'text/css; charset=utf-8',
                  '.js': 'application/javascript; charset=utf-8',
                  '.xml': 'application/xml; charset=utf-8',
                  '.txt': 'text/plain; charset=utf-8',
                  '.svg': 'image/svg+xml',
                  '.jpg': 'image/jpeg',
                  '.jpeg': 'image/jpeg',
                  '.png': 'image/png',
                  '.webp': 'image/webp',
                };
                res.setHeader('Content-Type', mimeMap[ext] || 'application/octet-stream');
                fs.createReadStream(target).pipe(res);
                return;
              }
            }
            next();
          });
        },
      },
      {
        name: 'copy-static-portfolio',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          if (!fs.existsSync(distDir)) {
            return;
          }
          for (const file of ['style.css', 'script.js', 'sitemap.xml', 'robots.txt']) {
            const srcFile = path.resolve(__dirname, file);
            if (fs.existsSync(srcFile)) {
              fs.copyFileSync(srcFile, path.resolve(distDir, file));
            }
          }
          const srcAssets = path.resolve(__dirname, 'assets');
          const distAssets = path.resolve(distDir, 'assets');
          if (fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
