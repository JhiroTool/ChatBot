import { saveVoiceSettings, getVoiceSettings } from '../lib/db';

describe('Voice Settings', () => {
  beforeEach(() => {
    const db = require('expo-sqlite').openDatabaseSync('test.db');
    db.execSync('DELETE FROM voice_settings');
  });

  it('returns defaults when no settings exist', () => {
    const settings = getVoiceSettings();
    expect(settings).toBeDefined();
    expect(settings.pitch).toBe(1.0);
    expect(settings.rate).toBe(1.0);
    expect(settings.autoSpeak).toBe(false);
    expect(settings.voiceId).toBeNull();
  });

  it('saves and retrieves voice settings', () => {
    saveVoiceSettings({
      voiceId: 'en-US',
      pitch: 1.2,
      rate: 0.8,
      autoSpeak: true,
    });

    const retrieved = getVoiceSettings();
    expect(retrieved.voiceId).toBe('en-US');
    expect(retrieved.pitch).toBe(1.2);
    expect(retrieved.rate).toBe(0.8);
    expect(retrieved.autoSpeak).toBe(true);
  });

  it('updates existing settings', () => {
    saveVoiceSettings({
      voiceId: null,
      pitch: 1.0,
      rate: 1.0,
      autoSpeak: false,
    });

    saveVoiceSettings({
      voiceId: 'en-GB',
      pitch: 0.9,
      rate: 1.1,
      autoSpeak: true,
    });

    const retrieved = getVoiceSettings();
    expect(retrieved.voiceId).toBe('en-GB');
    expect(retrieved.pitch).toBe(0.9);
    expect(retrieved.rate).toBe(1.1);
    expect(retrieved.autoSpeak).toBe(true);
  });
});