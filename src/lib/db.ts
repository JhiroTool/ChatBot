import { openDatabaseSync, SQLiteDatabase } from 'expo-sqlite';
import { Chat, Message, ProviderConfig } from '../types';

let database: SQLiteDatabase;

export function getDatabase(): SQLiteDatabase {
  if (!database) {
    database = openDatabaseSync('chatbot.db');
  }
  return database;
}

export function initializeDatabase(): void {
  const db = getDatabase();
  db.execSync(`
    CREATE TABLE IF NOT EXISTS chats (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      companion_id TEXT NOT NULL,
      model TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      chat_id TEXT NOT NULL REFERENCES chats(id) ON DELETE CASCADE,
      role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
      content TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS companion_settings (
      companion_id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      persona TEXT NOT NULL,
      avatar_color TEXT NOT NULL,
      avatar_url TEXT,
      voice_id TEXT
    );
    CREATE TABLE IF NOT EXISTS provider_config (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      preset_id TEXT NOT NULL,
      base_url TEXT NOT NULL,
      model TEXT NOT NULL,
      api_key TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS voice_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      voice_id TEXT,
      pitch REAL DEFAULT 1.0,
      rate REAL DEFAULT 1.0,
      auto_speak INTEGER DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS idx_messages_chat_id ON messages(chat_id);
  `);
}

// Chat operations
export function createChat(
  title: string,
  companionId: string,
  model: string
): Chat {
  const db = getDatabase();
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  const now = Date.now();
  db.runSync(
    `INSERT INTO chats (id, title, companion_id, model, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)`,
    [id, title, companionId, model, now, now]
  );
  return { id, title, companionId, model, createdAt: now, updatedAt: now };
}

export function getChats(): Chat[] {
  const db = getDatabase();
  const rows = db.getAllSync(`SELECT * FROM chats ORDER BY updated_at DESC`) as any[];
  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    companionId: row.companion_id,
    model: row.model,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));
}

export function getChat(id: string): Chat | undefined {
  const db = getDatabase();
  const row = db.getFirstSync(`SELECT * FROM chats WHERE id = ?`, [id]) as any;
  if (!row) return undefined;
  return {
    id: row.id,
    title: row.title,
    companionId: row.companion_id,
    model: row.model,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function updateChat(id: string, updates: Partial<Chat>): void {
  const db = getDatabase();
  const sets: string[] = [];
  const values: (string | number)[] = [];

  if (updates.title !== undefined) {
    sets.push(`title = ?`);
    values.push(updates.title);
  }
  if (updates.companionId !== undefined) {
    sets.push(`companion_id = ?`);
    values.push(updates.companionId);
  }
  if (updates.model !== undefined) {
    sets.push(`model = ?`);
    values.push(updates.model);
  }
  if (updates.updatedAt !== undefined) {
    sets.push(`updated_at = ?`);
    values.push(updates.updatedAt);
  }

  values.push(id);

  db.runSync(`UPDATE chats SET ${sets.join(', ')} WHERE id = ?`, values);
}

export function deleteChat(id: string): void {
  const db = getDatabase();
  db.runSync(`DELETE FROM chats WHERE id = ?`, [id]);
}

// Message operations
export function createMessage(
  chatId: string,
  role: 'user' | 'assistant' | 'system',
  content: string
): Message {
  const db = getDatabase();
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  const now = Date.now();
  db.runSync(
    `INSERT INTO messages (id, chat_id, role, content, created_at) VALUES (?, ?, ?, ?, ?)`,
    [id, chatId, role, content, now]
  );
  return { id, chatId, role, content, createdAt: now };
}

export function getMessages(chatId: string): Message[] {
  const db = getDatabase();
  const rows = db.getAllSync(
    `SELECT * FROM messages WHERE chat_id = ? ORDER BY created_at ASC`,
    [chatId]
  ) as any[];
  return rows.map((row) => ({
    id: row.id,
    chatId: row.chat_id,
    role: row.role as 'user' | 'assistant' | 'system',
    content: row.content,
    createdAt: row.created_at,
  }));
}

export function getLastMessage(chatId: string): Message | undefined {
  const db = getDatabase();
  const row = db.getFirstSync(
    `SELECT * FROM messages WHERE chat_id = ? ORDER BY created_at DESC LIMIT 1`,
    [chatId]
  ) as any;
  if (!row) return undefined;
  return {
    id: row.id,
    chatId: row.chat_id,
    role: row.role as 'user' | 'assistant' | 'system',
    content: row.content,
    createdAt: row.created_at,
  };
}

export function deleteMessages(chatId: string): void {
  const db = getDatabase();
  db.runSync(`DELETE FROM messages WHERE chat_id = ?`, [chatId]);
}

// Provider config operations
export function saveProviderConfig(config: ProviderConfig): void {
  const db = getDatabase();
  db.runSync(
    `INSERT OR REPLACE INTO provider_config (id, preset_id, base_url, model, api_key) VALUES (1, ?, ?, ?, ?)`,
    [config.presetId, config.baseUrl, config.model, config.apiKey]
  );
}

export function getProviderConfig(): ProviderConfig | undefined {
  const db = getDatabase();
  const row = db.getFirstSync(`SELECT * FROM provider_config WHERE id = 1`) as any;
  if (!row) return undefined;
  return {
    presetId: row.preset_id,
    baseUrl: row.base_url,
    model: row.model,
    apiKey: row.api_key,
  };
}

// Voice settings operations
export function saveVoiceSettings(settings: {
  voiceId: string | null;
  pitch: number;
  rate: number;
  autoSpeak: boolean;
}): void {
  const db = getDatabase();
  db.runSync(
    `INSERT OR REPLACE INTO voice_settings (id, voice_id, pitch, rate, auto_speak) VALUES (1, ?, ?, ?, ?)`,
    [settings.voiceId, settings.pitch, settings.rate, settings.autoSpeak ? 1 : 0]
  );
}

export function getVoiceSettings(): {
  voiceId: string | null;
  pitch: number;
  rate: number;
  autoSpeak: boolean;
} {
  const db = getDatabase();
  const row = db.getFirstSync(`SELECT * FROM voice_settings WHERE id = 1`) as any;
  if (!row) {
    const defaultSettings = { voiceId: null, pitch: 1.0, rate: 1.0, autoSpeak: false };
    saveVoiceSettings(defaultSettings);
    return defaultSettings;
  }
  return {
    voiceId: row.voice_id,
    pitch: row.pitch,
    rate: row.rate,
    autoSpeak: row.auto_speak === 1,
  };
}

// Companion settings operations
export function saveCompanionSetting(
  companionId: string,
  setting: {
    name: string;
    persona: string;
    avatarColor: string;
    avatarUrl?: string;
    voiceId?: string;
  }
): void {
  const db = getDatabase();
  db.runSync(
    `INSERT OR REPLACE INTO companion_settings (companion_id, name, persona, avatar_color, avatar_url, voice_id) VALUES (?, ?, ?, ?, ?, ?)`,
    [companionId, setting.name, setting.persona, setting.avatarColor, setting.avatarUrl ?? null, setting.voiceId ?? null]
  );
}

export function getCompanionSetting(
  companionId: string
): {
  name: string;
  persona: string;
  avatarColor: string;
  avatarUrl?: string;
  voiceId?: string;
} | undefined {
  const db = getDatabase();
  const row = db.getFirstSync(
    `SELECT * FROM companion_settings WHERE companion_id = ?`,
    [companionId]
    ) as any;
  if (!row) return undefined;
  return {
    name: row.name,
    persona: row.persona,
    avatarColor: row.avatar_color,
    avatarUrl: row.avatar_url,
    voiceId: row.voice_id,
  };
}

export function getAllCompanionSettings(): Map<
  string,
  {
    name: string;
    persona: string;
    avatarColor: string;
    avatarUrl?: string;
    voiceId?: string;
  }
> {
  const db = getDatabase();
  const rows = db.getAllSync(`SELECT * FROM companion_settings`) as any[];
  const map = new Map<
    string,
    {
      name: string;
      persona: string;
      avatarColor: string;
      avatarUrl?: string;
      voiceId?: string;
    }
  >();
  for (const row of rows) {
    map.set(row.companion_id, {
      name: row.name,
      persona: row.persona,
      avatarColor: row.avatar_color,
      avatarUrl: row.avatar_url,
      voiceId: row.voice_id,
    });
  }
  return map;
}