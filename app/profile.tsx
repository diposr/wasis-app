import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowLeft, Target, Flame, Ruler, Weight } from 'lucide-react-native';
import { useUserStore } from '../stores/userStore';
import { useDiaryStore } from '../stores/diaryStore';
import { colors } from '../lib/constants';
import { calculateMacros } from '../lib/utils';

const GOAL_LABEL: Record<string, string> = {
  lose: 'Turunkan Berat',
  maintain: 'Jaga Berat',
  gain: 'Tambah Massa',
};

export default function ProfileScreen() {
  const router = useRouter();
  const { user, reset } = useUserStore();
  const resetDiary = useDiaryStore((s) => s.loadFromStorage);

  const macros = user ? calculateMacros(user.daily_calorie_target) : null;

  function handleReset() {
    Alert.alert(
      'Reset Profil',
      'Semua data akan dihapus dan kamu akan kembali ke onboarding. Lanjutkan?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            await reset();
            router.replace('/(onboarding)/welcome');
          },
        },
      ],
    );
  }

  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: colors.textTertiary }}>Memuat profil...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backBtn}
          activeOpacity={0.7}
        >
          <ArrowLeft color={colors.textSecondary} size={22} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profil</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Avatar & name */}
        <View style={styles.profileSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user.name.charAt(0).toUpperCase()}
            </Text>
          </View>
          <Text style={styles.profileName}>{user.name}</Text>
          <View style={styles.goalBadge}>
            <Text style={styles.goalBadgeText}>{GOAL_LABEL[user.goal]}</Text>
          </View>
          {user.streak > 0 && (
            <View style={styles.streakBadge}>
              <Text style={styles.streakText}>🔥 {user.streak} hari berturut-turut</Text>
            </View>
          )}
        </View>

        {/* Stats */}
        <Text style={styles.sectionTitle}>Statistik</Text>
        <View style={styles.statsGrid}>
          {[
            { label: 'Usia', value: `${user.age}`, unit: 'tahun', icon: '🎂' },
            { label: 'Tinggi', value: `${user.height}`, unit: 'cm', icon: '📏' },
            { label: 'Berat', value: `${user.weight}`, unit: 'kg', icon: '⚖️' },
            {
              label: 'Jenis Kelamin',
              value: user.gender === 'male' ? 'Laki-laki' : 'Perempuan',
              unit: '',
              icon: user.gender === 'male' ? '♂' : '♀',
            },
          ].map(({ label, value, unit, icon }) => (
            <View key={label} style={styles.statCard}>
              <Text style={styles.statIcon}>{icon}</Text>
              <Text style={styles.statValue}>{value}</Text>
              {unit ? <Text style={styles.statUnit}>{unit}</Text> : null}
              <Text style={styles.statLabel}>{label}</Text>
            </View>
          ))}
        </View>

        {/* Calorie target */}
        <Text style={styles.sectionTitle}>Target Kalori</Text>
        <View style={styles.calorieCard}>
          <View style={styles.calorieMain}>
            <Text style={styles.calorieValue}>{user.daily_calorie_target}</Text>
            <Text style={styles.calorieUnit}>kkal / hari</Text>
          </View>
          {macros && (
            <View style={styles.macroRow}>
              {[
                { label: 'Protein', value: macros.protein, color: colors.protein },
                { label: 'Karbo', value: macros.carbs, color: colors.carbs },
                { label: 'Lemak', value: macros.fat, color: colors.fat },
              ].map(({ label, value, color }) => (
                <View key={label} style={styles.macroItem}>
                  <Text style={[styles.macroValue, { color }]}>{value}g</Text>
                  <Text style={styles.macroLabel}>{label}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Preferences */}
        {user.dietary_preferences.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Preferensi Makan</Text>
            <View style={styles.prefRow}>
              {user.dietary_preferences.map((p) => (
                <View key={p} style={styles.prefChip}>
                  <Text style={styles.prefChipText}>{p}</Text>
                </View>
              ))}
            </View>
          </>
        )}

        {/* Reset */}
        <TouchableOpacity
          onPress={handleReset}
          style={styles.resetBtn}
          activeOpacity={0.8}
        >
          <Text style={styles.resetBtnText}>Reset & Mulai Ulang</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    color: colors.textPrimary,
    fontSize: 17,
    fontWeight: '700',
  },
  profileSection: {
    alignItems: 'center',
    paddingVertical: 28,
    gap: 8,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#1A2A05',
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  avatarText: {
    color: colors.primary,
    fontSize: 28,
    fontWeight: '800',
  },
  profileName: {
    color: colors.textPrimary,
    fontSize: 22,
    fontWeight: '800',
  },
  goalBadge: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 5,
  },
  goalBadgeText: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  streakBadge: {
    backgroundColor: '#2A1F05',
    borderWidth: 1,
    borderColor: '#F97316',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  streakText: {
    color: '#F97316',
    fontSize: 13,
    fontWeight: '600',
  },
  sectionTitle: {
    color: colors.textTertiary,
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
    marginTop: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 24,
  },
  statCard: {
    width: '47.5%',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    gap: 2,
  },
  statIcon: {
    fontSize: 22,
    marginBottom: 4,
  },
  statValue: {
    color: colors.textPrimary,
    fontSize: 20,
    fontWeight: '700',
  },
  statUnit: {
    color: colors.textTertiary,
    fontSize: 11,
  },
  statLabel: {
    color: colors.textTertiary,
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
    marginTop: 2,
  },
  calorieCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    padding: 20,
    marginBottom: 24,
    gap: 16,
  },
  calorieMain: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  calorieValue: {
    color: colors.primary,
    fontSize: 40,
    fontWeight: '800',
    letterSpacing: -1,
  },
  calorieUnit: {
    color: colors.textSecondary,
    fontSize: 15,
  },
  macroRow: {
    flexDirection: 'row',
    gap: 16,
  },
  macroItem: {
    gap: 2,
  },
  macroValue: {
    fontSize: 16,
    fontWeight: '700',
  },
  macroLabel: {
    color: colors.textTertiary,
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  prefRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 28,
  },
  prefChip: {
    backgroundColor: '#1A2A05',
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  prefChipText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '500',
  },
  resetBtn: {
    backgroundColor: '#2A0A0A',
    borderWidth: 1,
    borderColor: '#7F1D1D',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  resetBtnText: {
    color: '#F87171',
    fontSize: 15,
    fontWeight: '600',
  },
});
