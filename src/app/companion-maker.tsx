import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { COMPANION_PRESETS } from '../types';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../lib/theme';
import { Companion } from '../types';
import { addCompanion } from '../lib/companions';
import { saveCompanionSetting } from '../lib/db';

const COLORS_PALETTE = ['#8b5cf6', '#ff7eb6', '#7ee787', '#a8c5ff', '#ffb86c', '#ff5555'];

export default function CompanionMakerScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [selectedColor, setSelectedColor] = useState(COLORS_PALETTE[0]);
  const [selectedPreset, setSelectedPreset] = useState('anime');
  const [extraNotes, setExtraNotes] = useState('');

  const handleSave = () => {
    if (!name.trim()) {
      alert('Please enter a name');
      return;
    }

    const preset = COMPANION_PRESETS.find((p) => p.id === selectedPreset);
    const persona = extraNotes.trim()
      ? `${preset?.persona ?? ''}\n\nAdditional notes: ${extraNotes}`
      : (preset?.persona ?? '');

    const companion: Companion = {
      id: `custom-${Date.now()}`,
      name: name.trim(),
      persona,
      avatarColor: selectedColor,
      isCustom: true,
    };

    addCompanion(companion);
    saveCompanionSetting(companion.id, {
      name: companion.name,
      persona: companion.persona,
      avatarColor: companion.avatarColor,
    });

    router.back();
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.label}>Name</Text>
        <Input value={name} onChangeText={setName} placeholder="Companion name" />
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Accent Colour</Text>
        <View style={styles.colorRow}>
          {COLORS_PALETTE.map((color) => (
            <TouchableOpacity
              key={color}
              style={[
                styles.colorSwatch,
                { backgroundColor: color },
                selectedColor === color && styles.colorSelected,
              ]}
              onPress={() => setSelectedColor(color)}
            />
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Style Preset</Text>
        {COMPANION_PRESETS.map((preset) => (
          <TouchableOpacity
            key={preset.id}
            style={[
              styles.presetButton,
              selectedPreset === preset.id && styles.presetSelected,
            ]}
            onPress={() => setSelectedPreset(preset.id)}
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
        <Text style={styles.label}>Extra Personality Notes</Text>
        <Input
          value={extraNotes}
          onChangeText={setExtraNotes}
          placeholder="Add extra details about your companion..."
          multiline
        />
      </View>

      <View style={styles.section}>
        <Button title="Save Companion" onPress={handleSave} />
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
  colorRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  colorSwatch: {
    width: 40,
    height: 40,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorSelected: {
    borderColor: COLORS.text,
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
});