import { ProviderPreset, ProviderConfig } from '../types';

export const PROVIDER_PRESETS: ProviderPreset[] = [
  {
    id: 'deepseek',
    name: 'DeepSeek',
    baseUrl: 'https://api.deepseek.com/v1',
    defaultModel: 'deepseek-chat',
  },
  {
    id: 'openrouter',
    name: 'OpenRouter (free models)',
    baseUrl: 'https://openrouter.ai/api/v1',
    defaultModel: 'meta-llama/llama-3.1-8b-instruct:free',
  },
  {
    id: 'groq',
    name: 'Groq',
    baseUrl: 'https://api.groq.com/openai/v1',
    defaultModel: 'llama-3.1-8b-instant',
  },
  {
    id: 'ollama',
    name: 'Ollama (local PC)',
    baseUrl: 'http://<pc-ip>:11434/v1',
    defaultModel: 'llama3.1',
  },
  {
    id: 'custom',
    name: 'Custom base URL',
    baseUrl: '',
    defaultModel: '',
  },
];

export function getPreset(id: string): ProviderPreset | undefined {
  return PROVIDER_PRESETS.find((p) => p.id === id);
}

export function buildDefaultConfig(presetId: string): ProviderConfig {
  const preset = getPreset(presetId);
  return {
    presetId,
    baseUrl: preset?.baseUrl ?? '',
    model: preset?.defaultModel ?? '',
    apiKey: '',
  };
}

// OpenAI-compatible streaming endpoint
export function getChatEndpoint(baseUrl: string): string {
  const trimmed = baseUrl.replace(/\/+$/, '');
  if (trimmed.endsWith('/v1')) {
    return `${trimmed}/chat/completions`;
  }
  return `${trimmed}/v1/chat/completions`;
}

// Parse an SSE line into a token string or null
export function parseSSELine(line: string): string | null {
  const trimmed = line.trim();
  if (!trimmed.startsWith('data:')) return null;
  const payload = trimmed.slice(5).trim();
  if (payload === '[DONE]') return null;
  try {
    const json = JSON.parse(payload);
    const delta = json?.choices?.[0]?.delta?.content;
    if (typeof delta === 'string') return delta;
    return null;
  } catch {
    return null;
  }
}