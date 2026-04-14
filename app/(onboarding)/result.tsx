import { useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Animated,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useUserStore } from '../../stores/userStore';
import { colors, typography, effects } from '../../lib/constants';
import { calculateCalories, calculateMacros, generateId } from '../../lib/utils';
import { supabase } from '../../lib/supabase';
import Button from '../../components/ui/Button';

export default function Result() {
  const router = useRouter();
  const { setUser, setOnboarded } = useUserStore();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  const params = useLocalSearchParams<{
    name: string;
    gender: 'male' | 'female';
    age: string;
    height: string;
    weight: string;
    goal: 'lose' | 'maintain' | 'gain';
    preferences: string;
  }>();

  const gender = params.gender ?? 'male';
  const age = Number(params.age) || 25;
  const height = Number(params.height) || 170;
  const weight = Number(params.weight) || 65;
  const goal = params.goal ?? 'maintain';
  const preferences = params.preferences
    ? params.preferences.split(',').filter(Boolean)
    : [];

  const dailyCalories = calculateCalories(gender, age, height, weight, goal);
  const macros = calculateMacros(dailyCalories);

  const goalLabel = {
    lose: 'Turunkan Berat',
    maintain: 'Jaga Berat',
    gain: 'Tambah Massa',
  }[goal];

  const goalDesc = {
    lose: 'Kamu berada di jalur defisit kalori yang sehat.',
    maintain: 'Kamu akan menjaga berat badanmu saat ini.',
    gain: 'Kamu dalam mode surplus untuk mendukung pertumbuhan otot.',
  }[goal];

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: false,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: false,
      }),
    ]).start();
  }, []);

  async function handleStart() {
    try {
      console.log('[Onboarding] Button pressed');
      console.log('[Onboarding] Saving profile...');
      
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        console.error('[Onboarding] No user found');
        Alert.alert('Error', 'Sesi kadaluarsa. Silakan login kembali.');
        return;
      }

      // Save profile to Supabase
      const { error } = await supabase.from('users').upsert({
        id: user.id,
        email: user.email,
        name: params.name ?? 'User',
        gender: gender,
        age: age,
        height: height,
        weight: weight,
        goal: goal,
        preferences: preferences,
        calorie_target: dailyCalories,
        protein_target: macros.protein,
        carbs_target: macros.carbs,
        fat_target: macros.fat,
      });

      if (error) {
        console.error('[Onboarding] Save error:', error);
        Alert.alert('Error', 'Gagal menyimpan profil. Coba lagi.');
        return;
      }

      console.log('[Onboarding] Profile saved! Navigating to home...');
      
      // Update local state
      const localUser = {
        id: user.id,
        name: params.name ?? 'User',
        gender,
        age,
        height,
        weight,
        goal,
        dietary_preferences: preferences,
        daily_calorie_target: dailyCalories,
        streak: 0,
      };
      await setUser(localUser);
      await setOnboarded(true);
      
      // Navigate to home
      router.replace('/(tabs)');
      
    } catch (err) {
      console.error('[Onboarding] Error:', err);
      Alert.alert('Error', 'Terjadi kesalahan. Coba lagi.');
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Rencanamu sudah siap!</Text>
            </View>
            <Text style={styles.title}>
              Hei, {params.name ?? 'Sobat'}.{"\n"}Ini targetmu.
            </Text>
          </View>

          {/* Calorie card */}
          <View style={styles.calorieCard}>
            <Text style={styles.calorieNumber}>{dailyCalories}</Text>
            <Text style={styles.calorieUnit}>kkal / hari</Text>
            <View style={styles.divider} />
            <Text style={styles.goalLabelText}>{goalLabel}</Text>
            <Text style={styles.goalDesc}>{goalDesc}</Text>
          </View>

          {/* Macros */}
          <Text style={styles.sectionTitle}>Target Makro Harian</Text>
          <View style={styles.macroRow}>
            {[
              { label: 'Protein', value: macros.protein, color: colors.protein, icon: '🥩' },
              { label: 'Karbo', value: macros.carbs, color: colors.carbs, icon: '🍚' },
              { label: 'Lemak', value: macros.fat, color: colors.fat, icon: '🥑' },
            ].map(({ label, value, color, icon }) => (
              <View key={label} style={styles.macroCard}>
                <Text style={styles.macroIcon}>{icon}</Text>
                <Text style={[styles.macroValue, { color }]}>{value}g</Text>
                <Text style={styles.macroLabel}>{label}</Text>
              </View>
            ))}
          </View>

          {/* Stats */}
          <Text style={styles.sectionTitle}>Ringkasan Profilmu</Text>
          <View style={styles.statsCard}>
            {[
              { label: 'Usia', value: `${age} tahun` },
              { label: 'Tinggi', value: `${height} cm` },
              { label: 'Berat', value: `${weight} kg` },
              {
                label: 'Preferensi',
                value: preferences.length > 0 ? `${preferences.length} dipilih` : 'Tidak ada',
              },
            ].map(({ label, value }, i) => (
              <View
                key={label}
                style={[
                  styles.statRow,
                  i < 3 && { borderBottomWidth: 1, borderBottomColor: colors.outlineVariant },
                ]}
              >
                <Text style={styles.statLabel}>{label}</Text>
                <Text style={styles.statValue}>{value}</Text>
              </View>
            ))}
          </View>
        </Animated.View>
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title="Mulai Perjalananku 🚀"
          onPress={handleStart}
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
  header: {
    paddingTop: 24,
    marginBottom: 28,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: '#1A2A05',
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 5,
    marginBottom: 16,
  },
  badgeText: {
    ...typography.labelStyle,
    color: colors.primary,
    letterSpacing: 0.5,
  },
  title: {
    color: colors.onSurface,
    fontSize: 30,
    fontWeight: '800',
    lineHeight: 38,
    letterSpacing: -1,
  },
  calorieCard: {
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 24,
    padding: 28,
    alignItems: 'center',
    marginBottom: 28,
    ...effects.subtleGlow,
  },
  calorieNumber: {
    color: colors.primary,
    fontSize: 64,
    fontWeight: '800',
    letterSpacing: -2,
    lineHeight: 72,
  },
  calorieUnit: {
    color: colors.onSurfaceVariant,
    fontSize: 16,
    marginTop: 4,
  },
  divider: {
    width: 40,
    height: 2,
    backgroundColor: colors.outlineVariant,
    borderRadius: 2,
    marginVertical: 16,
  },
  goalLabelText: {
    color: colors.onSurface,
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 6,
  },
  goalDesc: {
    color: colors.onSurfaceVariant,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
  sectionTitle: {
    ...typography.labelStyle,
    color: colors.textTertiary,
    marginBottom: 12,
  },
  macroRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 28,
  },
  macroCard: {
    flex: 1,
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    gap: 4,
  },
  macroIcon: {
    fontSize: 22,
    marginBottom: 4,
  },
  macroValue: {
    fontSize: 22,
    fontWeight: '800',
  },
  macroLabel: {
    ...typography.labelStyle,
    fontSize: 9,
    color: colors.textTertiary,
  },
  statsCard: {
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: 18,
    overflow: 'hidden',
    marginBottom: 24,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  statLabel: {
    color: colors.onSurfaceVariant,
    fontSize: 14,
  },
  statValue: {
    color: colors.onSurface,
    fontSize: 14,
    fontWeight: '600',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 24,
    paddingBottom: 36,
    paddingTop: 16,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.outlineVariant,
  },
});

