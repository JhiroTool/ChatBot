import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { getChats, createChat, deleteChat } from '../lib/db';
import { COMPANIONS } from '../lib/companions';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../lib/theme';
import { Chat } from '../types';

export default function HomeScreen() {
  const router = useRouter();
  const [chats, setChats] = useState<Chat[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadChats();
  }, []);

  const loadChats = () => {
    setChats(getChats());
  };

  const handleNewChat = () => {
    const defaultCompanion = COMPANIONS[0];
    const chat = createChat('New Chat', defaultCompanion.id, 'deepseek-chat');
    router.push(`/chat/${chat.id}`);
  };

  const handleDeleteChat = (id: string) => {
    deleteChat(id);
    loadChats();
  };

  const filteredChats = chats.filter((c) =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getCompanionName = (companionId: string) => {
    const c = COMPANIONS.find((comp) => comp.id === companionId);
    return c?.name ?? 'Unknown';
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString();
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>ChatBot</Text>
        <TouchableOpacity style={styles.newButton} onPress={handleNewChat}>
          <Text style={styles.newButtonText}>+ New Chat</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search chats..."
          placeholderTextColor={COLORS.textMuted}
          style={styles.searchInput}
        />
      </View>

      <FlatList
        data={filteredChats}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.chatItem}
            onPress={() => router.push(`/chat/${item.id}`)}
            onLongPress={() => handleDeleteChat(item.id)}
          >
            <View style={styles.chatInfo}>
              <Text style={styles.chatTitle}>{item.title}</Text>
              <Text style={styles.chatMeta}>
                {getCompanionName(item.companionId)} · {formatDate(item.updatedAt)}
              </Text>
            </View>
            <TouchableOpacity onPress={() => handleDeleteChat(item.id)}>
              <Text style={styles.deleteText}>Delete</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No chats yet. Start a new one!</Text>
          </View>
        }
      />

      <View style={styles.footer}>
        <TouchableOpacity onPress={() => router.push('/settings')}>
          <Text style={styles.footerText}>Settings</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.push('/companion-maker')}>
          <Text style={styles.footerText}>Companion Maker</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.push('/voice-settings')}>
          <Text style={styles.footerText}>Voice</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.border,
  },
  title: {
    color: COLORS.text,
    fontSize: FONT_SIZES.xxl,
    fontWeight: 'bold',
  },
  newButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
  },
  newButtonText: {
    color: COLORS.text,
    fontWeight: '600',
  },
  searchContainer: {
    padding: SPACING.md,
  },
  searchInput: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    color: COLORS.text,
    fontSize: FONT_SIZES.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chatItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.border,
  },
  chatInfo: {
    flex: 1,
  },
  chatTitle: {
    color: COLORS.text,
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
  chatMeta: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.sm,
    marginTop: SPACING.xs,
  },
  deleteText: {
    color: COLORS.error,
    fontSize: FONT_SIZES.sm,
  },
  empty: {
    padding: SPACING.xxl,
    alignItems: 'center',
  },
  emptyText: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.md,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: SPACING.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: COLORS.border,
  },
  footerText: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.sm,
  },
});