import { saveProviderConfig, getProviderConfig } from '../lib/db';
import { type ProviderConfig } from '../types';

describe('Provider Config', () => {
  beforeEach(() => {
    const db = require('expo-sqlite').openDatabaseSync('test.db');
    db.execSync('DELETE FROM provider_config');
  });

  it('saves and retrieves provider config', () => {
    const config: ProviderConfig = {
      presetId: 'deepseek',
      baseUrl: 'https://api.deepseek.com/v1',
      model: 'deepseek-chat',
      apiKey: 'sk-test123',
    };

    saveProviderConfig(config);
    const retrieved = getProviderConfig();

    expect(retrieved).toBeDefined();
    expect(retrieved?.presetId).toBe('deepseek');
    expect(retrieved?.baseUrl).toBe('https://api.deepseek.com/v1');
    expect(retrieved?.model).toBe('deepseek-chat');
    expect(retrieved?.apiKey).toBe('sk-test123');
  });

  it('returns undefined when no config exists', () => {
    const retrieved = getProviderConfig();
    expect(retrieved).toBeUndefined();
  });

  it('replaces existing config', () => {
    const config1: ProviderConfig = {
      presetId: 'openrouter',
      baseUrl: 'https://openrouter.ai/api/v1',
      model: 'meta-llama/llama-3.1-8b-instruct:free',
      apiKey: '',
    };

    const config2: ProviderConfig = {
      presetId: 'groq',
      baseUrl: 'https://api.groq.com/openai/v1',
      model: 'llama-3.1-8b-instant',
      apiKey: 'sk-groq-test',
    };

    saveProviderConfig(config1);
    saveProviderConfig(config2);

    const retrieved = getProviderConfig();
    expect(retrieved?.presetId).toBe('groq');
    expect(retrieved?.model).toBe('llama-3.1-8b-instant');
  });
});