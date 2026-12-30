import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Clipboard } from 'react-native';
import { COLORS, SPACING, FONT_SIZES } from '../lib/theme';

interface MarkdownProps {
  content: string;
}

export function Markdown({ content }: MarkdownProps) {
  const lines = content.split('\n');
  const blocks: { type: 'code' | 'text'; content: string; lang?: string }[] = [];
  let currentCode: string[] = [];
  let inCode = false;
  let codeLang = '';

  for (const line of lines) {
    if (line.startsWith('```')) {
      if (inCode) {
        blocks.push({ type: 'code', content: currentCode.join('\n'), lang: codeLang });
        currentCode = [];
        inCode = false;
      } else {
        inCode = true;
        codeLang = line.slice(3).trim();
      }
    } else if (inCode) {
      currentCode.push(line);
    } else {
      blocks.push({ type: 'text', content: line });
    }
  }
  if (inCode) {
    blocks.push({ type: 'code', content: currentCode.join('\n'), lang: codeLang });
  }

  return (
    <View style={styles.container}>
      {blocks.map((block, i) => {
        if (block.type === 'code') {
          return (
            <View key={i} style={styles.codeBlock}>
              <Text style={styles.codeText}>{block.content}</Text>
              <TouchableOpacity
                style={styles.copyButton}
                onPress={() => {
                  Clipboard.setString(block.content);
                }}
              >
                <Text style={styles.copyText}>Copy</Text>
              </TouchableOpacity>
            </View>
          );
        }
        return (
          <Text key={i} style={styles.text}>
            {block.content}
          </Text>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  text: {
    color: COLORS.text,
    fontSize: FONT_SIZES.md,
    lineHeight: 22,
  },
  codeBlock: {
    backgroundColor: COLORS.surfaceLight,
    borderRadius: 8,
    padding: SPACING.md,
    marginVertical: SPACING.sm,
  },
  codeText: {
    color: COLORS.text,
    fontFamily: 'monospace',
    fontSize: FONT_SIZES.sm,
  },
  copyButton: {
    position: 'absolute',
    top: SPACING.sm,
    right: SPACING.sm,
    backgroundColor: COLORS.primary,
    padding: SPACING.xs,
    borderRadius: 4,
  },
  copyText: {
    color: COLORS.text,
    fontSize: FONT_SIZES.xs,
  },
});