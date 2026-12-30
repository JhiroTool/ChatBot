import { getMessages, createMessage, getLastMessage, deleteMessages } from '../lib/db';

describe('Message Store', () => {
  beforeEach(() => {
    // Reset database state
    const db = require('expo-sqlite').openDatabaseSync('test.db');
    db.execSync('DELETE FROM messages');
  });

  it('creates a message', () => {
    const msg = createMessage('chat-1', 'user', 'Hello');
    expect(msg).toHaveProperty('id');
    expect(msg.role).toBe('user');
    expect(msg.content).toBe('Hello');
  });

  it('retrieves messages', () => {
    createMessage('chat-1', 'user', 'Hello');
    createMessage('chat-1', 'assistant', 'Hi there');
    const msgs = getMessages('chat-1');
    expect(msgs.length).toBe(2);
    expect(msgs[0].content).toBe('Hello');
    expect(msgs[1].content).toBe('Hi there');
  });

  it('gets last message', () => {
    createMessage('chat-1', 'user', 'First');
    createMessage('chat-1', 'assistant', 'Second');
    const last = getLastMessage('chat-1');
    expect(last?.content).toBe('Second');
    expect(last?.role).toBe('assistant');
  });

  it('returns undefined for empty chat', () => {
    const last = getLastMessage('empty-chat');
    expect(last).toBeUndefined();
  });

  it('deletes messages', () => {
    createMessage('chat-1', 'user', 'Hello');
    deleteMessages('chat-1');
    const msgs = getMessages('chat-1');
    expect(msgs.length).toBe(0);
  });
});