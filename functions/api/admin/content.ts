import { defaultCmsContent } from '../../../src/data/cms-defaults';

interface Env {
  ADMIN_PASSWORD?: string;
  CONTENT_DB?: {
    prepare(query: string): {
      bind(...values: unknown[]): { run(): Promise<unknown> };
      first<T = Record<string, unknown>>(): Promise<T | null>;
    };
  };
}

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });

const isAuthorized = (request: Request, env: Env) => {
  if (!env.ADMIN_PASSWORD) return true;
  const key = request.headers.get('X-Admin-Key') || '';
  return key === env.ADMIN_PASSWORD;
};

export const onRequestGet = async ({ request, env }: { request: Request; env: Env }) => {
  if (!isAuthorized(request, env)) return json({ error: 'Yetkisiz erişim.' }, 401);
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
};

export const onRequestPut = async ({ request, env }: { request: Request; env: Env }) => {
  if (!isAuthorized(request, env)) return json({ error: 'Şifre hatalı.' }, 401);
  if (!env.CONTENT_DB) {
    return json({ error: 'Cloudflare Pages ayarlarında CONTENT_DB (D1) bağlı değil.' }, 503);
  }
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
};
