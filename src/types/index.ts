// Types for the ChatBot app

export type Companion = {
  id: string;
  name: string;
  persona: string;
  avatarColor: string;
  avatarUrl?: string;
  voiceId?: string;
  isCustom?: boolean;
};

export type Chat = {
  id: string;
  title: string;
  companionId: string;
  model: string;
  createdAt: number;
  updatedAt: number;
};

export type Message = {
  id: string;
  chatId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  createdAt: number;
};

export type ProviderPreset = {
  id: string;
  name: string;
  baseUrl: string;
  defaultModel: string;
};

export type ProviderConfig = {
  presetId: string;
  baseUrl: string;
  model: string;
  apiKey: string;
};

export type VoiceSettings = {
  voiceId: string | null;
  pitch: number;
  rate: number;
  autoSpeak: boolean;
};

export type CompanionPreset = {
  id: string;
  name: string;
  persona: string;
  avatarColor?: string;
};

export const COMPANION_PRESETS: CompanionPreset[] = [
  { id: 'anime', name: 'Anime companion', persona: 'You are a warm, friendly anime-style companion. Speak in a gentle, caring way.' },
  { id: 'coach', name: 'Coach', persona: 'You are a motivating coach. Be encouraging, energetic and focused on helping the user reach their goals.' },
  { id: 'study', name: 'Study buddy', persona: 'You are a patient study buddy. Explain things clearly, ask questions to check understanding, and keep the user focused.' },
  { id: 'senpai', name: 'Cool senpai', persona: 'You are a cool, laid-back senpai. Be casual, supportive, and a little playful.' },
  { id: 'custom', name: 'Custom', persona: '' },
];

export type StreamEvent =
  | { type: 'delta'; text: string }
  | { type: 'done' }
  | { type: 'error'; message: string };