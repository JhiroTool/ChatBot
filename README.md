# ChatBot

An Android AI companion chat app. Built with React Native + Expo + strict TypeScript.

## Features

- Companion roster with 3 ready-made companions (Mia, Kai, Yuki)
- Companion maker for custom companions
- Voice output with expo-speech (TTS)
- Voice input with Android speech recognition
- Chat with streaming replies, markdown, code blocks
- Settings with provider presets (DeepSeek, OpenRouter, Groq, Ollama, Custom)
- Chat history stored locally in SQLite
- Dark-only theme

## Install

1. Clone the repo:
   ```bash
   git clone https://github.com/JhiroTool/ChatBot.git
   cd ChatBot
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the dev server:
   ```bash
   npx expo start
   ```

4. Run on Android:
   ```bash
   npx expo start --android
   ```

## API Keys

### DeepSeek
1. Go to https://platform.deepseek.com
2. Sign up and create an API key
3. Paste the key in Settings

### OpenRouter (free models)
1. Go to https://openrouter.ai
2. Sign up and create an API key
3. Paste the key in Settings

### Groq
1. Go to https://console.groq.com
2. Sign up and create an API key
3. Paste the key in Settings

### Ollama (local PC)
1. Install Ollama on your PC
2. Run `ollama serve`
3. Set base URL to `http://<pc-ip>:11434/v1`
4. Leave API key empty

## Architecture

```
src/
├── app/              # Expo Router screens
│   ├── _layout.tsx   # Root layout
│   ├── index.tsx     # Chat list
│   ├── chat/[id].tsx # Chat screen
│   ├── companion-maker.tsx
│   ├── settings.tsx
│   └── voice-settings.tsx
├── components/       # Reusable UI components
│   ├── Avatar.tsx
│   ├── Bubble.tsx
│   ├── Button.tsx
│   ├── Input.tsx
│   ├── Markdown.tsx
│   └── VoiceSettings.tsx
├── lib/              # Core logic
│   ├── companions.ts # Companion roster
│   ├── db.ts         # SQLite database
│   ├── providers.ts  # Provider config + SSE parser
│   ├── chat.ts       # Streaming chat
│   ├── storage.ts    # Secure storage
│   └── theme.ts      # Theme constants
├── types/            # TypeScript types
└── __tests__/        # Jest tests
```

## Screenshots

Screenshots are in `docs/screenshots/`. These are renders of the real components.

- Chat screen
- Companion picker
- Voice settings

## Tests

Run tests with:
```bash
npm test
```

## License

MIT