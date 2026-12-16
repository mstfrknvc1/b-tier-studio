import { defaultCmsContent } from '../../src/data/cms-defaults';

interface Env {
  CONTENT_DB?: {
    prepare(query: string): {
      first<T = Record<string, unknown>>(): Promise<T | null>;
    };
  };
}

export const onRequestGet = async ({ env }: { env: Env }) => {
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
    } catch {
      // Fall back cleanly to default content if D1 table is not yet migrated
    }
  }

  return new Response(JSON.stringify({ content, updatedAt }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
};
