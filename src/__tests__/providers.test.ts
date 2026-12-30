import { parseSSELine, getChatEndpoint, buildDefaultConfig, getPreset } from '../lib/providers';

describe('Provider Config', () => {
  it('builds default config for deepseek', () => {
    const config = buildDefaultConfig('deepseek');
    expect(config.presetId).toBe('deepseek');
    expect(config.baseUrl).toBe('https://api.deepseek.com/v1');
    expect(config.model).toBe('deepseek-chat');
  });

  it('builds default config for openrouter', () => {
    const config = buildDefaultConfig('openrouter');
    expect(config.presetId).toBe('openrouter');
    expect(config.baseUrl).toBe('https://openrouter.ai/api/v1');
    expect(config.model).toBe('meta-llama/llama-3.1-8b-instruct:free');
  });

  it('builds default config for groq', () => {
    const config = buildDefaultConfig('groq');
    expect(config.presetId).toBe('groq');
    expect(config.baseUrl).toBe('https://api.groq.com/openai/v1');
    expect(config.model).toBe('llama-3.1-8b-instant');
  });

  it('builds default config for ollama', () => {
    const config = buildDefaultConfig('ollama');
    expect(config.presetId).toBe('ollama');
    expect(config.baseUrl).toBe('http://<pc-ip>:11434/v1');
    expect(config.model).toBe('llama3.1');
  });

  it('builds default config for custom', () => {
    const config = buildDefaultConfig('custom');
    expect(config.presetId).toBe('custom');
    expect(config.baseUrl).toBe('');
    expect(config.model).toBe('');
  });

  it('gets preset by id', () => {
    const preset = getPreset('deepseek');
    expect(preset).toBeDefined();
    expect(preset?.name).toBe('DeepSeek');
  });

  it('returns undefined for unknown preset', () => {
    const preset = getPreset('unknown');
    expect(preset).toBeUndefined();
  });
});

describe('Chat Endpoint', () => {
  it('builds endpoint for v1 base URL', () => {
    expect(getChatEndpoint('https://api.deepseek.com/v1')).toBe(
      'https://api.deepseek.com/v1/chat/completions'
    );
  });

  it('builds endpoint for base URL without v1', () => {
    expect(getChatEndpoint('https://api.example.com')).toBe(
      'https://api.example.com/v1/chat/completions'
    );
  });

  it('handles trailing slash', () => {
    expect(getChatEndpoint('https://api.deepseek.com/v1/')).toBe(
      'https://api.deepseek.com/v1/chat/completions'
    );
  });
});

describe('SSE Parser', () => {
  it('parses delta content', () => {
    const line = 'data: {"choices":[{"delta":{"content":"Hello"}}]}';
    expect(parseSSELine(line)).toBe('Hello');
  });

  it('returns null for [DONE]', () => {
    const line = 'data: [DONE]';
    expect(parseSSELine(line)).toBeNull();
  });

  it('returns null for non-data lines', () => {
    const line = 'event: message';
    expect(parseSSELine(line)).toBeNull();
  });

  it('returns null for empty delta', () => {
    const line = 'data: {"choices":[{"delta":{}}]}';
    expect(parseSSELine(line)).toBeNull();
  });

  it('returns null for invalid JSON', () => {
    const line = 'data: {invalid json}';
    expect(parseSSELine(line)).toBeNull();
  });

  it('handles multiple chunks', () => {
    const lines = [
      'data: {"choices":[{"delta":{"content":"Hello"}}]}',
      'data: {"choices":[{"delta":{"content":" world"}}]}',
      'data: [DONE]',
    ];
    const results = lines.map(parseSSELine);
    expect(results).toEqual(['Hello', ' world', null]);
  });
});