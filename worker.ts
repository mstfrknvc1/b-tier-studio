import { defaultCmsContent } from './src/data/cms-defaults';

interface D1Database {
  prepare(query: string): {
    bind(...values: unknown[]): { run(): Promise<unknown> };
    first<T = Record<string, unknown>>(): Promise<T | null>;
  };
}

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  CONTENT_DB?: D1Database;
  ADMIN_PASSWORD?: string;
}

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });

const isAuthorized = (request: Request, env: Env) => {
  if (!env.ADMIN_PASSWORD) return true;
  return (request.headers.get('X-Admin-Key') || '') === env.ADMIN_PASSWORD;
};

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const { pathname } = url;

    if (pathname === '/api/cms' && request.method === 'GET') {
      let content = defaultCmsContent;
      let updatedAt: string | null = null;
      if (env.CONTENT_DB) {
        try {
          const row = await env.CONTENT_DB.prepare(
            'SELECT content, updated_at FROM site_content WHERE id = 1'
          ).first<{ content: string; updated_at: string }>();
          if (row?.content) {
            content = { ...defaultCmsContent, ...JSON.parse(row.content) };
            updatedAt = row.updated_at;
          }
        } catch {}
      }
      return json({ content, updatedAt });
    }

    if (pathname === '/api/admin/content') {
      if (!isAuthorized(request, env)) return json({ error: 'Şifre hatalı veya yetkisiz erişim.' }, 401);

      if (request.method === 'GET') {
        let content = defaultCmsContent;
        if (env.CONTENT_DB) {
          try {
            const row = await env.CONTENT_DB.prepare(
              'SELECT content FROM site_content WHERE id = 1'
            ).first<{ content: string }>();
            if (row?.content) content = { ...defaultCmsContent, ...JSON.parse(row.content) };
          } catch {}
        }
        return json({ content, hasDatabase: Boolean(env.CONTENT_DB) });
      }

      if (request.method === 'PUT') {
        if (!env.CONTENT_DB) return json({ error: 'CONTENT_DB (D1) bağlı değil.' }, 503);
        let payload: unknown;
        try {
          payload = await request.json();
        } catch {
          return json({ error: 'Geçersiz JSON.' }, 400);
        }
        const merged = { ...defaultCmsContent, ...(payload as Record<string, unknown>) };
        await env.CONTENT_DB.prepare(
          'INSERT INTO site_content (id, content, updated_at) VALUES (1, ?, CURRENT_TIMESTAMP) ON CONFLICT(id) DO UPDATE SET content = excluded.content, updated_at = CURRENT_TIMESTAMP'
        )
          .bind(JSON.stringify(merged))
          .run();
        return json({ ok: true, content: merged });
      }

      return json({ error: 'Method not allowed.' }, 405);
    }

    return env.ASSETS.fetch(request);
  },
};
