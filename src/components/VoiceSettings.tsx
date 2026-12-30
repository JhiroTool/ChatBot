import React, { useState } from 'react';
import { View, Text, StyleSheet, Switch, Alert, TextInput } from 'react-native';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../lib/theme';
import * as Speech from 'expo-speech';

export function VoiceSettings({
  voiceSettings,
  onVoiceSettingsChange,
  onSpeakTest,
}: {
  voiceSettings: { voiceId: string | null; pitch: number; rate: number; autoSpeak: boolean };
  onVoiceSettingsChange: (settings: { voiceId: string | null; pitch: number; rate: number; autoSpeak: boolean }) => void;
  onSpeakTest?: (text: string) => void;
}) {
  const [isSpeaking, setIsSpeaking] = useState(false);

  const testSpeak = (text: string) => {
    try {
      setIsSpeaking(true);
      Speech.speak(text, {
        voice: voiceSettings.voiceId ?? undefined,
        pitch: voiceSettings.pitch,
        rate: voiceSettings.rate,
        onDone: () => setIsSpeaking(false),
        onError: () => setIsSpeaking(false),
      });
      if (onSpeakTest) onSpeakTest(text);
    } catch (e) {
      Alert.alert('Error', 'Could not speak: ' + (e instanceof Error ? e.message : String(e)));
      setIsSpeaking(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Voice Settings</Text>
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>Voice Pitch</Text>
        <Text style={styles.value}>{(voiceSettings.pitch * 100).toFixed(0)}%</Text>
      </View>
      <View style={styles.inputRow}>
        <TextInput
          value={voiceSettings.pitch.toString()}
          onChangeText={(v) => {
            const num = parseFloat(v);
            if (!isNaN(num)) {
              onVoiceSettingsChange({ ...voiceSettings, pitch: Math.max(0.5, Math.min(2.0, num)) });
            }
          }}
          keyboardType="numeric"
          style={styles.smallInput}
        />
        <Text style={styles.hint}>Range: 0.5 - 2.0</Text>
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>Voice Speed</Text>
        <Text style={styles.value}>{(voiceSettings.rate * 100).toFixed(0)}%</Text>
      </View>
      <View style={styles.inputRow}>
        <TextInput
          value={voiceSettings.rate.toString()}
          onChangeText={(v) => {
            const num = parseFloat(v);
            if (!isNaN(num)) {
              onVoiceSettingsChange({ ...voiceSettings, rate: Math.max(0.5, Math.min(2.0, num)) });
            }
          }}
          keyboardType="numeric"
          style={styles.smallInput}
        />
        <Text style={styles.hint}>Range: 0.5 - 2.0</Text>
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>Auto-Speak Replies</Text>
        <Switch
          value={voiceSettings.autoSpeak}
          onValueChange={(v) => onVoiceSettingsChange({ ...voiceSettings, autoSpeak: v })}
          trackColor={{ false: COLORS.border, true: COLORS.primary }}
        />
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>Status: {isSpeaking ? 'Speaking...' : 'Idle'}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
  },
  section: {
    paddingBottom: SPACING.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
  },
  label: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.sm,
  },
  value: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  smallInput: {
    backgroundColor: COLORS.background,
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.sm,
    color: COLORS.text,
    fontSize: FONT_SIZES.sm,
    width: 80,
    marginRight: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  hint: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.xs,
  },
});