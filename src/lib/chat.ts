import { parseSSELine, getChatEndpoint } from './providers';
import { Message } from '../types';

export type StreamCallback = (event: { type: 'delta'; text: string } | { type: 'done' } | { type: 'error'; message: string }) => void;

export async function streamChat(
  baseUrl: string,
  apiKey: string,
  model: string,
  messages: { role: string; content: string }[],
  onEvent: StreamCallback,
  signal?: AbortSignal
): Promise<void> {
  const endpoint = getChatEndpoint(baseUrl);

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (apiKey) {
    headers['Authorization'] = `Bearer ${apiKey}`;
  }

  const body = JSON.stringify({
    model,
    messages,
    stream: true,
  });

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers,
      body,
      signal,
    });

    if (!response.ok) {
      const text = await response.text();
      let message = `Request failed: ${response.status}`;
      if (response.status === 401) {
        message = 'Bad API key. Please check your settings.';
      } else if (response.status === 429) {
        message = 'Rate limit reached. Try again later.';
      } else if (response.status === 404) {
        message = 'Model not found. Check the model name.';
      } else if (text) {
        try {
          const json = JSON.parse(text);
          message = json?.error?.message || message;
        } catch {
          message = text.slice(0, 200);
        }
      }
      onEvent({ type: 'error', message });
      return;
    }

    if (!response.body) {
      onEvent({ type: 'error', message: 'No response body' });
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const token = parseSSELine(line);
        if (token) {
          onEvent({ type: 'delta', text: token });
        }
      }
    }

    // Process remaining buffer
    if (buffer.trim()) {
      const token = parseSSELine(buffer);
      if (token) {
        onEvent({ type: 'delta', text: token });
      }
    }

    onEvent({ type: 'done' });
  } catch (err) {
    if (signal?.aborted) {
      onEvent({ type: 'done' });
      return;
    }
    const message = err instanceof Error ? err.message : 'Network error';
    if (message.includes('Network request failed') || message.includes('Failed to fetch')) {
      onEvent({ type: 'error', message: 'No network connection. Check your internet.' });
    } else {
      onEvent({ type: 'error', message });
    }
  }
}