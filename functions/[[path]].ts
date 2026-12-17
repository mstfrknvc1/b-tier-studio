import { defaultCmsContent } from '../src/data/cms-defaults';

interface Env {
  ACCESS_TEAM_DOMAIN?: string;
  ACCESS_AUD?: string;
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

function decodeBase64Url(value: string): Uint8Array {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(normalized + '='.repeat((4 - (normalized.length % 4)) % 4));
  return Uint8Array.from(raw, (char) => char.charCodeAt(0));
}

async function verifyAccessJwt(request: Request, env: Env): Promise<boolean> {
  const token = request.headers.get('Cf-Access-Jwt-Assertion');
  if (!token || !env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD) return false;
  try {
    const [encodedHeader, encodedPayload, encodedSignature] = token.split('.');
    const header = JSON.parse(new TextDecoder().decode(decodeBase64Url(encodedHeader)));
    const claims = JSON.parse(new TextDecoder().decode(decodeBase64Url(encodedPayload)));
    const team = env.ACCESS_TEAM_DOMAIN.replace(/^https?:\/\//, '').replace(/\/$/, '');
    const certificateResponse = await fetch(`https://${team}/cdn-cgi/access/certs`);
    if (!certificateResponse.ok) return false;
    const certificates = (await certificateResponse.json()) as { keys?: JsonWebKey[] };
    const key = certificates.keys?.find(
      (candidate) => (candidate as JsonWebKey & { kid?: string }).kid === header.kid
    );
    if (!key || header.alg !== 'RS256') return false;
    const cryptoKey = await crypto.subtle.importKey(
      'jwk',
      key,
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
      false,
      ['verify']
    );
    const signingInput = new TextEncoder().encode(`${encodedHeader}.${encodedPayload}`);
    const validSignature = await crypto.subtle.verify(
      'RSASSA-PKCS1-v1_5',
      cryptoKey,
      decodeBase64Url(encodedSignature),
      signingInput
    );
    const expectedIssuer = `https://${team}`;
    const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
    return (
      validSignature &&
      claims.iss === expectedIssuer &&
      audiences.includes(env.ACCESS_AUD) &&
      claims.exp > Date.now() / 1000
    );
  } catch {
    return false;
  }
}

async function notFoundPage(context: {
  request: Request;
  next: (request?: Request) => Promise<Response>;
}): Promise<Response> {
  const url = new URL('/404.html', context.request.url);
  const res = await context.next(new Request(url, { method: 'GET' }));
  return new Response(res.body, {
    status: 404,
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}

export async function onRequest(context: {
  request: Request;
  env: Env;
  next: (request?: Request) => Promise<Response>;
}): Promise<Response> {
  const { request, env } = context;
  const url = new URL(request.url);
  const host = url.hostname.toLowerCase();
  const isAdminHost = host === 'admin.b-tier.com.tr';
  const isAdminPath = /^\/admin(?:\/|$)/i.test(url.pathname) || /^\/api\/admin(?:\/|$)/i.test(url.pathname);

  // Never expose /admin or /api/admin on the public b-tier.com.tr domain
  if (isAdminPath && !isAdminHost) {
    return notFoundPage(context);
  }

  // Public read-only CMS API
  if (url.pathname === '/api/cms' && request.method === 'GET') {
    let content = defaultCmsContent;
    let updatedAt = new Date().toISOString();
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

  // Admin host: strictly requires Cloudflare Access JWT
  if (isAdminHost) {
    if (!(await verifyAccessJwt(request, env))) {
      return new Response('Cloudflare Access oturumu gerekli.', {
        status: 401,
        headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
      });
    }

    if (url.pathname === '/api/admin/content') {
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
      }

      return new Response('Method not allowed.', { status: 405, headers: { Allow: 'GET, PUT' } });
    }

    if (url.pathname === '/' || url.pathname === '/admin' || url.pathname === '/admin/') {
      const adminUrl = new URL('/admin/index.html', request.url);
      return context.next(new Request(adminUrl, { method: 'GET' }));
    }
  }

  const response = await context.next();
  if (response.status === 404 && request.method === 'GET') {
    return notFoundPage(context);
  }
  return response;
}
