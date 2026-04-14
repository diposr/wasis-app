import { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { colors, typography } from '../../lib/constants';
import Button from '../../components/ui/Button';

const PREFERENCES = [
  { id: 'halal', label: 'Halal', icon: '🌙' },
  { id: 'vegetarian', label: 'Vegetarian', icon: '🥦' },
  { id: 'vegan', label: 'Vegan', icon: '🌱' },
  { id: 'gluten-free', label: 'Bebas Gluten', icon: '🌾' },
  { id: 'dairy-free', label: 'Bebas Susu', icon: '🥛' },
  { id: 'high-protein', label: 'Tinggi Protein', icon: '💪' },
  { id: 'low-carb', label: 'Rendah Karbo', icon: '🥩' },
  { id: 'no-pork', label: 'Tanpa Babi', icon: '🚫' },
];

export default function Preferences() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    name: string;
    gender: 'male' | 'female';
    age: string;
    height: string;
    weight: string;
    goal: 'lose' | 'maintain' | 'gain';
  }>();

  const [selected, setSelected] = useState<string[]>([]);

  function toggle(id: string) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  function handleContinue() {
    router.push({
      pathname: '/(onboarding)/result',
      params: { ...params, preferences: selected.join(',') },
    });
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Step indicator */}
          <View style={styles.stepRow}>
            {[1, 2, 3].map((s) => (
              <View key={s} style={[styles.stepDot, styles.stepDotActive]} />
            ))}
          </View>

          <Text style={styles.label}>Langkah 3 dari 3</Text>
          <Text style={styles.title}>Preferensi{"\n"}makanmu</Text>
          <Text style={styles.subtitle}>
            Pilih semua yang sesuai. Ini opsional — boleh dilewati.
          </Text>

          <View style={styles.grid}>
            {PREFERENCES.map((p) => {
              const active = selected.includes(p.id);
              return (
                <TouchableOpacity
                  key={p.id}
                  onPress={() => toggle(p.id)}
                  activeOpacity={0.8}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text style={styles.chipIcon}>{p.icon}</Text>
                  <Text style={[styles.chipLabel, active && styles.chipLabelActive]}>
                    {p.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {selected.length > 0 && (
            <Text style={styles.hint}>
              {selected.length} preferensi dipilih
            </Text>
          )}
        </ScrollView>
      </View>

      <View style={styles.footer}>
        <Button
          title="Lihat Rencanaku"
          onPress={handleContinue}
        />
        <TouchableOpacity
          onPress={() =>
            router.push({
              pathname: '/(onboarding)/result',
              params: { ...params, preferences: '' },
            })
          }
          style={{ marginTop: 12, alignItems: 'center' }}
        >
          <Text style={{ color: colors.textTertiary, fontSize: 14 }}>
            Lewati
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  stepRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 20,
    marginBottom: 24,
  },
  stepDot: {
    width: 24,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.surfaceContainerHigh,
  },
  stepDotActive: {
    backgroundColor: colors.primary,
    width: 40,
  },
  label: {
    ...typography.labelStyle,
    color: colors.textTertiary,
    marginBottom: 8,
  },
  title: {
    color: colors.onSurface,
    fontSize: 32,
    fontWeight: '800',
    lineHeight: 40,
    letterSpacing: -1,
    marginBottom: 12,
  },
  subtitle: {
    color: colors.onSurfaceVariant,
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 32,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  chipActive: {
    borderColor: colors.primary,
    backgroundColor: '#1A2A05', // Dark lime tint
  },
  chipIcon: {
    fontSize: 16,
  },
  chipLabel: {
    color: colors.onSurfaceVariant,
    fontSize: 14,
    fontWeight: '500',
  },
  chipLabelActive: {
    color: colors.primary,
    fontWeight: '600',
  },
  hint: {
    color: colors.textTertiary,
    fontSize: 13,
    marginTop: 16,
    textAlign: 'center',
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 24,
    paddingTop: 12,
  },
});

