import assert from 'node:assert/strict';
import test from 'node:test';
import worker from '../server/worker.ts';

const origin = 'https://blog.bobhuang.cn';
const env = {
  AI_API_KEY: 'test-server-key',
  RATE_LIMITER: { limit: async () => ({ success: true }) },
};
const question = { context: '站内资料', messages: [{ role: 'user', content: '介绍一下 Bob' }] };

function request(data = question, method = 'POST', source = origin) {
  const body = method === 'POST' ? JSON.stringify(data) : undefined;
  return new Request('https://example.com/api/assistant', {
    method, body,
    headers: { Origin: source, 'Content-Type': 'application/json', 'Content-Length': String(Buffer.byteLength(body || '')) },
  });
}

test('Worker 只接受站点来源和规定的消息，拒绝超限请求', async () => {
  const preflight = await worker.fetch(request(question, 'OPTIONS'), env);
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get('Access-Control-Allow-Origin'), origin);
  assert.equal((await worker.fetch(request(question, 'POST', 'https://example.com'), env)).status, 403);
  assert.equal((await worker.fetch(request(), { ...env, AI_API_KEY: '' })).status, 503);
  assert.equal((await worker.fetch(request({ ...question, messages: [{ role: 'system', content: 'test' }] }), env)).status, 400);
  assert.equal((await worker.fetch(request({ ...question, context: 'a'.repeat(101000) }), env)).status, 413);
  const limited = { ...env, RATE_LIMITER: { limit: async () => ({ success: false }) } };
  assert.equal((await worker.fetch(request(), limited)).status, 429);
});

test('Worker 固定上游配置，只返回模型流，隐藏上游错误详情', async t => {
  const stream = 'data: {"choices":[{"delta":{"content":"你好"}}]}\n\n';
  const upstream = t.mock.method(globalThis, 'fetch', async () =>
    new Response(stream, { headers: { 'Content-Type': 'text/event-stream', 'X-Test': env.AI_API_KEY } }));
  const input = { ...question, model: 'override', base: 'https://example.com', max_tokens: 9999 };
  const response = await worker.fetch(request(input), { ...env, AI_API_KEY: 'Bearer ' + env.AI_API_KEY });
  const [url, options] = upstream.mock.calls[0].arguments;
  assert.equal(url, 'https://api.siliconflow.cn/v1/chat/completions');
  assert.equal(options.headers.Authorization, 'Bearer ' + env.AI_API_KEY);
  assert.equal(options.redirect, 'manual');
  const body = JSON.parse(options.body);
  assert.equal(body.model, 'Qwen/Qwen3-8B');
  assert.equal(body.enable_thinking, false);
  assert.equal(body.max_tokens, 800);
  assert.equal(body.messages[0].role, 'system');
  assert.ok(body.messages[1].content.includes(question.context));
  assert.equal(response.headers.get('X-Test'), null);
  assert.equal(await response.text(), stream);
  upstream.mock.mockImplementation(async () => new Response(env.AI_API_KEY, { status: 401 }));
  const error = await worker.fetch(request(), env);
  assert.equal(error.status, 502);
  assert.equal(error.headers.get('X-Assistant-Error'), 'upstream-401');
  assert.equal(await error.text(), '');
  upstream.mock.mockImplementation(async () => Response.redirect('https://example.com/', 307));
  const redirect = await worker.fetch(request(), env);
  assert.equal(redirect.status, 502);
  assert.equal(redirect.headers.get('X-Assistant-Error'), 'upstream-307');
  assert.equal(redirect.headers.has('Location'), false);
});
