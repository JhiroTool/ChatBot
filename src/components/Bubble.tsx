import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS } from '../lib/theme';
import { Message } from '../types';

interface BubbleProps {
  message: Message;
  companionColor: string;
  isUser: boolean;
}

export function Bubble({ message, companionColor, isUser }: BubbleProps) {
  const bgColor = isUser ? COLORS.primary : companionColor + '33';
  const textColor = isUser ? COLORS.text : COLORS.text;

  return (
    <View style={[styles.bubble, { backgroundColor: bgColor, alignSelf: isUser ? 'flex-end' : 'flex-start' }]}>
      <Text style={[styles.text, { color: textColor }]}>{message.content}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: {
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginVertical: SPACING.sm,
    maxWidth: '70%',
  },
  text: {
    fontSize: 15,
    lineHeight: 20,
  },
});