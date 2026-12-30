import { saveCompanionSetting, getCompanionSetting, getAllCompanionSettings } from '../lib/db';

describe('Companion Settings', () => {
  beforeEach(() => {
    const db = require('expo-sqlite').openDatabaseSync('test.db');
    db.execSync('DELETE FROM companion_settings');
  });

  it('saves and retrieves companion setting', () => {
    saveCompanionSetting('test-id', {
      name: 'Mia',
      persona: 'calm and gentle',
      avatarColor: '#a8c5ff',
      avatarUrl: 'companion-silver.jpg',
    });

    const retrieved = getCompanionSetting('test-id');
    expect(retrieved).toBeDefined();
    expect(retrieved?.name).toBe('Mia');
    expect(retrieved?.avatarColor).toBe('#a8c5ff');
    expect(retrieved?.avatarUrl).toBe('companion-silver.jpg');
  });

  it('returns undefined when no setting exists', () => {
    const retrieved = getCompanionSetting('nonexistent');
    expect(retrieved).toBeUndefined();
  });

  it('retrieves all companion settings', () => {
    saveCompanionSetting('one', {
      name: 'Mia',
      persona: 'calm',
      avatarColor: '#a8c5ff',
    });
    saveCompanionSetting('two', {
      name: 'Kai',
      persona: 'cool',
      avatarColor: '#7ee787',
    });

    const all = getAllCompanionSettings();
    expect(all.size).toBe(2);
    expect(all.get('one')?.name).toBe('Mia');
    expect(all.get('two')?.name).toBe('Kai');
  });
});