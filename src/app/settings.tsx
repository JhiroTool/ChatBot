import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { PROVIDER_PRESETS } from '../lib/providers';
import { getProviderConfig, saveProviderConfig } from '../lib/db';
import { getApiKey, saveApiKey } from '../lib/storage';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../lib/theme';

export default function SettingsScreen() {
  const router = useRouter();
  const [selectedPreset, setSelectedPreset] = useState('deepseek');
  const [baseUrl, setBaseUrl] = useState('');
  const [model, setModel] = useState('');
  const [apiKey, setApiKey] = useState('');

  useEffect(() => {
    loadConfig();
  }, []);

  const loadConfig = async () => {
    const config = getProviderConfig();
    if (config) {
      setSelectedPreset(config.presetId);
      setBaseUrl(config.baseUrl);
      setModel(config.model);
    }
    const key = await getApiKey();
    if (key) setApiKey(key);
  };

  const handlePresetChange = (presetId: string) => {
    setSelectedPreset(presetId);
    const preset = PROVIDER_PRESETS.find((p) => p.id === presetId);
    if (preset) {
      setBaseUrl(preset.baseUrl);
      setModel(preset.defaultModel);
    }
  };

  const handleSave = async () => {
    saveProviderConfig({
      presetId: selectedPreset,
      baseUrl,
      model,
      apiKey: '',
    });
    await saveApiKey(apiKey);
    Alert.alert('Saved', 'Settings saved successfully.');
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.label}>Provider Preset</Text>
        {PROVIDER_PRESETS.map((preset) => (
          <TouchableOpacity
            key={preset.id}
            style={[
              styles.presetButton,
              selectedPreset === preset.id && styles.presetSelected,
            ]}
            onPress={() => handlePresetChange(preset.id)}
          >
            <Text
              style={[
                styles.presetText,
                selectedPreset === preset.id && styles.presetTextSelected,
              ]}
            >
              {preset.name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Base URL</Text>
        <Input value={baseUrl} onChangeText={setBaseUrl} placeholder="https://api.example.com/v1" />
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Model Name</Text>
        <Input value={model} onChangeText={setModel} placeholder="model-name" />
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>API Key</Text>
        <Input
          value={apiKey}
          onChangeText={setApiKey}
          placeholder="sk-..."
          secureTextEntry
        />
        <Text style={styles.hint}>Stored securely on device. No keys are baked into the app.</Text>
      </View>

      <View style={styles.section}>
        <Button title="Save Settings" onPress={handleSave} />
      </View>

      <View style={styles.section}>
        <Text style={styles.hint}>
          Ollama: set base URL to http://&lt;pc-ip&gt;:11434/v1 and leave API key empty.
        </Text>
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
  presetButton: {
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.surface,
    marginBottom: SPACING.sm,
  },
  presetSelected: {
    backgroundColor: COLORS.primary,
  },
  presetText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.md,
  },
  presetTextSelected: {
    color: COLORS.text,
    fontWeight: '600',
  },
  hint: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.xs,
    marginTop: SPACING.xs,
  },
});