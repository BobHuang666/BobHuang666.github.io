import type { AssistantApiConfig } from './types';
import { modelSettings } from './protocol';

export const ASSISTANT_STORAGE_KEY = 'ai-assistant-cfg';
export const ASSISTANT_PROXY = import.meta.env.VITE_AI_PROXY_URL?.trim();

export const DEFAULT_ASSISTANT_CONFIG: AssistantApiConfig = {
  key: '',
  ...modelSettings(import.meta.env.VITE_AI_API_BASE, import.meta.env.VITE_AI_MODEL),
};

export function validPersonalConfig({ base, model, key }: AssistantApiConfig) {
  if (!model.trim() || !key.trim()) return false;
  try {
    const url = new URL(base);
    return !url.username && !url.password && !url.search && !url.hash &&
      (url.protocol === 'https:' || (url.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)));
  } catch {
    return false;
  }
}

export function readAssistantConfig(): AssistantApiConfig {
  try {
    const stored = JSON.parse(localStorage.getItem(ASSISTANT_STORAGE_KEY) || 'null');
    if (stored && typeof stored.base === 'string' && typeof stored.model === 'string' &&
        typeof stored.key === 'string' && validPersonalConfig(stored)) return stored;
  } catch { /* 未开启本地存储时使用站点默认配置。 */ }
  return DEFAULT_ASSISTANT_CONFIG;
}
