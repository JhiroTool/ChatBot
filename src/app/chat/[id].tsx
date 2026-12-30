import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { getChat, getMessages, createMessage, updateChat } from '../../lib/db';
import { getCompanion } from '../../lib/companions';
import { getProviderConfig } from '../../lib/db';
import { getApiKey } from '../../lib/storage';
import { streamChat } from '../../lib/chat';
import { Avatar } from '../../components/Avatar';
import { Bubble } from '../../components/Bubble';
import { Markdown } from '../../components/Markdown';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../lib/theme';
import * as Speech from 'expo-speech';
import { Message } from '../../types';

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [chat, setChat] = useState<any>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    loadChat();
  }, [id]);

  const loadChat = () => {
    if (!id) return;
    const chatData = getChat(id);
    setChat(chatData);
    setMessages(getMessages(id));
  };

  const companion = chat ? getCompanion(chat.companionId) : null;

  const handleSend = async () => {
    if (!input.trim() || !chat || isStreaming) return;

    const userMessage = createMessage(chat.id, 'user', input.trim());
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setError(null);
    setIsStreaming(true);
    setStreamingText('');

    const providerConfig = getProviderConfig();
    const apiKey = (await getApiKey()) || providerConfig?.apiKey || '';

    const conversation = messages
      .concat(userMessage)
      .map((m) => ({ role: m.role, content: m.content }));

    // Add system message with companion persona
    if (companion) {
      conversation.unshift({ role: 'system', content: companion.persona });
    }

    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    let fullText = '';

    await streamChat(
      providerConfig?.baseUrl || '',
      apiKey,
      providerConfig?.model || 'deepseek-chat',
      conversation,
      (event) => {
        if (event.type === 'delta') {
          fullText += event.text;
          setStreamingText(fullText);
        } else if (event.type === 'done') {
          const assistantMessage = createMessage(chat.id, 'assistant', fullText);
          setMessages((prev) => [...prev, assistantMessage]);
          setStreamingText('');
          setIsStreaming(false);

          // Auto-speak if enabled
          // (handled in voice settings)

          // Update chat title if first message
          if (messages.length === 0) {
            updateChat(chat.id, { title: input.trim().slice(0, 30), updatedAt: Date.now() });
          } else {
            updateChat(chat.id, { updatedAt: Date.now() });
          }
        } else if (event.type === 'error') {
          setError(event.message);
          setIsStreaming(false);
        }
      },
      abortController.signal
    );
  };

  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsStreaming(false);
  };

  const handleRetry = () => {
    setError(null);
    // Remove last assistant message if exists
    const lastMsg = messages[messages.length - 1];
    if (lastMsg?.role === 'assistant') {
      // We don't have a delete single message function, so just resend
    }
  };

  const speakMessage = (text: string) => {
    setIsSpeaking(true);
    Speech.speak(text, {
      onDone: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          {companion && (
            <Avatar
              name={companion.name}
              color={companion.avatarColor}
              size={36}
              isSpeaking={isSpeaking}
            />
          )}
          <View style={styles.headerText}>
            <Text style={styles.companionName}>{companion?.name ?? 'Unknown'}</Text>
            <Text style={styles.modelName}>{chat?.model ?? ''}</Text>
          </View>
        </View>
        <TouchableOpacity onPress={() => router.push('/voice-settings')}>
          <Text style={styles.voiceButton}>🔊</Text>
        </TouchableOpacity>
      </View>

      {/* Messages */}
      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Bubble
            message={item}
            companionColor={companion?.avatarColor ?? COLORS.primary}
            isUser={item.role === 'user'}
          />
        )}
        ListFooterComponent={
          isStreaming ? (
            <View style={[styles.bubble, { backgroundColor: (companion?.avatarColor ?? COLORS.primary) + '33', alignSelf: 'flex-start' }]}>
              <Text style={styles.streamingText}>{streamingText || '...'}</Text>
            </View>
          ) : undefined
        }
        contentContainerStyle={styles.messageList}
      />

      {/* Error */}
      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity onPress={handleRetry}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Input */}
      <View style={styles.inputContainer}>
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder="Type a message..."
          placeholderTextColor={COLORS.textMuted}
          style={styles.input}
          multiline
        />
        {isStreaming ? (
          <TouchableOpacity style={styles.stopButton} onPress={handleStop}>
            <Text style={styles.stopText}>Stop</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.sendButton} onPress={handleSend}>
            <Text style={styles.sendText}>Send</Text>
          </TouchableOpacity>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.border,
  },
  backText: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.md,
  },
  headerCenter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: SPACING.md,
  },
  headerText: {
    marginLeft: SPACING.sm,
  },
  companionName: {
    color: COLORS.text,
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
  modelName: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.xs,
  },
  voiceButton: {
    fontSize: FONT_SIZES.lg,
  },
  messageList: {
    padding: SPACING.md,
  },
  bubble: {
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginVertical: SPACING.sm,
    maxWidth: '70%',
  },
  streamingText: {
    color: COLORS.text,
    fontSize: FONT_SIZES.md,
  },
  errorContainer: {
    backgroundColor: COLORS.error + '22',
    padding: SPACING.md,
    margin: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
  },
  errorText: {
    color: COLORS.error,
    fontSize: FONT_SIZES.sm,
  },
  retryText: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.sm,
    marginTop: SPACING.xs,
  },
  inputContainer: {
    flexDirection: 'row',
    padding: SPACING.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: COLORS.border,
  },
  input: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    color: COLORS.text,
    fontSize: FONT_SIZES.md,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sendButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.lg,
    justifyContent: 'center',
    borderRadius: BORDER_RADIUS.md,
    marginLeft: SPACING.sm,
  },
  sendText: {
    color: COLORS.text,
    fontWeight: '600',
  },
  stopButton: {
    backgroundColor: COLORS.error,
    paddingHorizontal: SPACING.lg,
    justifyContent: 'center',
    borderRadius: BORDER_RADIUS.md,
    marginLeft: SPACING.sm,
  },
  stopText: {
    color: COLORS.text,
    fontWeight: '600',
  },
});