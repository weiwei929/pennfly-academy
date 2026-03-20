import { buildFullSearchIndex } from '../utils/search';

export async function GET() {
  const index = await buildFullSearchIndex();

  return new Response(JSON.stringify(index), {
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
