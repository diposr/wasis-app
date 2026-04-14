import { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { colors, typography } from '../../lib/constants';
import Button from '../../components/ui/Button';

const GOALS = [
  {
    id: 'lose' as const,
    title: 'Turunkan Berat',
    description: 'Defisit kalori untuk membakar lemak secara optimal.',
    icon: '🔥',
    tag: '-500 kcal/hari',
  },
  {
    id: 'maintain' as const,
    title: 'Jaga Berat',
    description: 'Konsumsi kalori sesuai kebutuhanmu hari ini.',
    icon: '⚖️',
    tag: 'Seimbang',
  },
  {
    id: 'gain' as const,
    title: 'Tambah Massa',
    description: 'Surplus kalori untuk mendukung pertumbuhan otot.',
    icon: '💪',
    tag: '+300 kcal/hari',
  },
] as const;

export default function Goal() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    name: string;
    gender: 'male' | 'female';
    age: string;
    height: string;
    weight: string;
  }>();

  const [goal, setGoal] = useState<'lose' | 'maintain' | 'gain' | null>(null);

  function handleContinue() {
    router.push({
      pathname: '/(onboarding)/preferences',
      params: { ...params, goal: goal ?? '' },
    });
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={{ flex: 1, paddingHorizontal: 24 }}>
        {/* Step indicator */}
        <View style={styles.stepRow}>
          {[1, 2, 3].map((s) => (
            <View
              key={s}
              style={[
                styles.stepDot,
                s <= 2 && styles.stepDotActive,
              ]}
            />
          ))}
        </View>

        <Text style={styles.label}>Langkah 2 dari 3</Text>
        <Text style={styles.title}>Apa tujuan{"\n"}utamamu?</Text>
        <Text style={styles.subtitle}>
          Pilih satu. Kamu bisa mengubahnya nanti kapan saja.
        </Text>

        <View style={styles.cards}>
          {GOALS.map((g) => (
            <TouchableOpacity
              key={g.id}
              onPress={() => setGoal(g.id)}
              activeOpacity={0.8}
              style={[styles.card, goal === g.id && styles.cardActive]}
            >
              <View style={styles.cardLeft}>
                <Text style={styles.cardIcon}>{g.icon}</Text>
                <View style={{ flex: 1 }}>
                  <Text
                    style={[styles.cardTitle, goal === g.id && styles.cardTitleActive]}
                  >
                    {g.title}
                  </Text>
                  <Text style={styles.cardDesc}>{g.description}</Text>
                </View>
              </View>
              <View
                style={[
                  styles.tag,
                  goal === g.id && styles.tagActive,
                ]}
              >
                <Text
                  style={[styles.tagText, goal === g.id && styles.tagTextActive]}
                >
                  {g.tag}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.footer}>
        <Button
          title="Lanjut"
          onPress={handleContinue}
          disabled={goal === null}
        />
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
  cards: {
    gap: 12,
  },
  card: {
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: 18,
    padding: 18,
    gap: 12,
  },
  cardActive: {
    borderColor: colors.primary,
    backgroundColor: '#1A2A05', // Dark lime tint
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
  },
  cardIcon: {
    fontSize: 32,
    lineHeight: 38,
  },
  cardTitle: {
    color: colors.onSurface,
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 4,
  },
  cardTitleActive: {
    color: colors.primary,
  },
  cardDesc: {
    color: colors.onSurfaceVariant,
    fontSize: 13,
    lineHeight: 19,
  },
  tag: {
    alignSelf: 'flex-start',
    backgroundColor: colors.surfaceContainerHigh,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  tagActive: {
    backgroundColor: '#243808',
  },
  tagText: {
    color: colors.textTertiary,
    fontSize: 12,
    fontWeight: '600',
  },
  tagTextActive: {
    color: colors.primary,
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 24,
    paddingTop: 12,
  },
});

