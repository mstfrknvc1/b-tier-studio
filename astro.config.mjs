import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'astro/config';
import { defaultCmsContent } from './src/data/cms-defaults.ts';

const localCmsFile = path.resolve('./.local-cms.json');

const readLocalCms = () => {
  try {
    if (fs.existsSync(localCmsFile)) {
      return { ...defaultCmsContent, ...JSON.parse(fs.readFileSync(localCmsFile, 'utf-8')) };
    }
  } catch {}
  return defaultCmsContent;
};

export default defineConfig({
  site: 'https://btierstudio.com',
  output: 'static',
  vite: {
    build: { sourcemap: true },
    server: { allowedHosts: true },
    preview: { allowedHosts: true },
    plugins: [
      {
        name: 'btier-local-cms',
        apply: 'serve',
        configureServer(server) {
          server.middlewares.use(async (req, res, next) => {
            const pathname = (req.url || '').split('?')[0];
            if (pathname === '/admin' || pathname === '/admin/') {
              req.url = '/admin/index.html';
              return next();
            }
            if (pathname === '/api/cms' && req.method === 'GET') {
              res.statusCode = 200;
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.setHeader('Cache-Control', 'no-store');
              res.end(JSON.stringify({ content: readLocalCms(), updatedAt: null }));
              return;
            }
            if (pathname === '/api/admin/content' && req.method === 'GET') {
              res.statusCode = 200;
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.end(JSON.stringify({ content: readLocalCms(), hasDatabase: true }));
              return;
            }
            if (pathname === '/api/admin/content' && req.method === 'PUT') {
              const chunks = [];
              for await (const chunk of req) chunks.push(Buffer.from(chunk));
              try {
                const payload = JSON.parse(Buffer.concat(chunks).toString('utf-8'));
                const merged = { ...defaultCmsContent, ...payload };
                fs.writeFileSync(localCmsFile, JSON.stringify(merged, null, 2), 'utf-8');
                res.statusCode = 200;
                res.setHeader('Content-Type', 'application/json; charset=utf-8');
                res.end(JSON.stringify({ ok: true, content: merged }));
              } catch {
                res.statusCode = 400;
                res.end(JSON.stringify({ error: 'Geçersiz JSON.' }));
              }
              return;
            }
            next();
          });
        },
      },
    ],
  },
});
