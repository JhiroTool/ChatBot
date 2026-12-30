import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { getVoiceSettings, saveVoiceSettings } from '../lib/db';
import { VoiceSettings as VoiceSettingsComponent } from '../components/VoiceSettings';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../lib/theme';
import * as Speech from 'expo-speech';

export default function VoiceSettingsScreen() {
  const router = useRouter();
  const [voiceSettings, setVoiceSettings] = useState({
    voiceId: null as string | null,
    pitch: 1.0,
    rate: 1.0,
    autoSpeak: false,
  });

  useEffect(() => {
    const settings = getVoiceSettings();
    setVoiceSettings(settings);
  }, []);

  const handleVoiceSettingsChange = (settings: {
    voiceId: string | null;
    pitch: number;
    rate: number;
    autoSpeak: boolean;
  }) => {
    setVoiceSettings(settings);
    saveVoiceSettings(settings);
  };

  const testSpeak = (text: string) => {
    Speech.speak(text, {
      voice: voiceSettings.voiceId ?? undefined,
      pitch: voiceSettings.pitch,
      rate: voiceSettings.rate,
    });
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.label}>Voice Settings</Text>
        <VoiceSettingsComponent
          voiceSettings={voiceSettings}
          onVoiceSettingsChange={handleVoiceSettingsChange}
          onSpeakTest={testSpeak}
        />
      </View>

      <View style={styles.section}>
        <TouchableOpacity
          style={styles.testButton}
          onPress={() => testSpeak('Hello! I am your companion. Nice to meet you!')}
        >
          <Text style={styles.testButtonText}>Test Voice</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: SPACING.lg,
  },
  section: {
    marginBottom: SPACING.xl,
  },
  label: {
    color: COLORS.text,
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    marginBottom: SPACING.sm,
  },
  testButton: {
    backgroundColor: COLORS.primary,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
  },
  testButtonText: {
    color: COLORS.text,
    fontWeight: '600',
  },
});