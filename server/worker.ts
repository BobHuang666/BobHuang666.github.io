import { answer, type AssistantEnv } from './assistant.ts';

interface WorkerEnv extends AssistantEnv {
  RATE_LIMITER: { limit(input: { key: string }): Promise<{ success: boolean }> };
}

const origin = 'https://blog.bobhuang.cn';
const cors = {
  'Access-Control-Allow-Origin': origin,
  'Access-Control-Allow-Methods': 'POST',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Max-Age': '86400',
};

export default {
  async fetch(request: Request, env: WorkerEnv) {
    if (new URL(request.url).pathname !== '/api/assistant') return new Response(null, { status: 404 });
    if (request.headers.get('Origin') !== origin) return new Response(null, { status: 403 });
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    const key = request.headers.get('CF-Connecting-IP') || 'unknown';
    const { success } = await env.RATE_LIMITER.limit({ key });
    if (!success) return new Response(null, { status: 429, headers: cors });
    const response = await answer(request, env);
    for (const [name, value] of Object.entries(cors)) response.headers.set(name, value);
    return response;
  },
};
