import type { AssistantApiConfig } from './types';
import { ASSISTANT_PROXY } from './config';
import { completionBody, type Question } from './protocol';

export async function streamAssistantReply(
  question: Question,
  config: AssistantApiConfig,
  onChunk: (text: string) => void,
): Promise<void> {
  const personal = Boolean(config.key);
  const response = await fetch(personal ? `${config.base}/chat/completions` : ASSISTANT_PROXY, {
    method: 'POST',
    redirect: 'error',
    credentials: 'omit',
    signal: AbortSignal.timeout(60000),
    headers: {
      'Content-Type': 'application/json',
      ...(personal && { Authorization: `Bearer ${config.key}` }),
    },
    body: JSON.stringify(personal ? completionBody(question, config) : question),
  });

  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  let received = false;
  const reader = response.body?.getReader();
  if (!reader) throw new Error('模型未返回内容');
  const decoder = new TextDecoder();
  let buffer = '';
  while (true) {
    const { done, value } = await reader.read();
    buffer += done ? decoder.decode() + '\n' : decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      const data = line.replace(/^data:\s*/, '').trim();
      if (!data || data === '[DONE]') continue;
      try {
        const text = JSON.parse(data).choices?.[0]?.delta?.content;
        if (typeof text === 'string' && text) {
          received = true;
          onChunk(text);
        }
      } catch {
        // 兼容厂商可能拼接出畸形事件片段，跳过即可
      }
    }
    if (done) break;
  }
  if (!received) throw new Error('模型未返回内容');
}
