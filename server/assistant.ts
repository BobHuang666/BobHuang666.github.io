import { completionBody, modelSettings, type Question } from '../src/features/assistant/protocol.ts';

export interface AssistantEnv {
  AI_API_KEY?: string;
  VITE_AI_API_BASE?: string;
  VITE_AI_MODEL?: string;
}

function validQuestion(data: Question): boolean {
  return typeof data?.context === 'string' && data.context.length <= 10000 &&
    Array.isArray(data.messages) && data.messages.length > 0 && data.messages.length <= 9 &&
    data.messages[data.messages.length - 1]?.role === 'user' &&
    data.messages.every(m => (m?.role === 'user' || m?.role === 'assistant') &&
      typeof m.content === 'string' && m.content.length <= 2400 && m.content.trim().length > 0);
}

// 仅暴露错误类别和状态码，避免上游错误正文包含密钥或对话内容。
function unavailable(reason: string, status = 502) {
  return new Response(null, {
    status,
    headers: { 'X-Assistant-Error': reason, 'Cache-Control': 'no-store' },
  });
}

// 仅转发本站约定的对话数据。上游、密钥、模型、系统提示和生成参数全部由服务端决定。
export async function answer(request: Request, env: AssistantEnv) {
  const key = env.AI_API_KEY?.trim().replace(/^Bearer\s+/i, '');
  if (!key) return new Response(null, { status: 503 });
  if (request.method !== 'POST') return new Response(null, { status: 405 });
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') {
    return new Response(null, { status: 415 });
  }
  const length = Number(request.headers.get('content-length'));
  if (!length || length > 100_000) return new Response(null, { status: 413 });
  const data = await request.json().catch(() => null) as Question;
  if (!validQuestion(data)) return new Response(null, { status: 400 });
  const settings = modelSettings(env.VITE_AI_API_BASE, env.VITE_AI_MODEL);
  try {
    const upstream = await fetch(`${settings.base}/chat/completions`, {
      method: 'POST',
      // 在 Workers 和 Node 中均禁止自动跟随重定向，3xx 由下方非成功分支处理。
      redirect: 'manual',
      signal: AbortSignal.timeout(45000),
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream',
        'User-Agent': 'BobHuang-Site-Assistant/1.0 (+https://blog.bobhuang.cn/)',
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify(completionBody(data, settings)),
    });
    if (!upstream.ok || !upstream.headers.get('content-type')?.toLowerCase().startsWith('text/event-stream')) {
      await upstream.body?.cancel();
      return unavailable(upstream.ok ? 'invalid-stream' : `upstream-${upstream.status}`, upstream.status === 429 ? 429 : 502);
    }
    return new Response(upstream.body, {
      headers: { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    return unavailable(error instanceof Error && error.name === 'TimeoutError' ? 'timeout' : 'connection');
  }
}
