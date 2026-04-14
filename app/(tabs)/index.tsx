import { useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Image,
} from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { User, Camera, ChevronRight } from 'lucide-react-native';
import { useUserStore } from '../../stores/userStore';
import { useDiaryStore } from '../../stores/diaryStore';
import { useStreakStore } from '../../stores/streakStore';
import { colors } from '../../lib/constants';
import { calculateMacros, formatDate } from '../../lib/utils';

function greeting() {
  const h = new Date().getHours();
  if (h < 11) return 'Selamat pagi';
  if (h < 15) return 'Selamat siang';
  if (h < 18) return 'Selamat sore';
  return 'Selamat malam';
}

// Inline ring — no dependency on broken colors.surfaceLight
function CalorieRing({
  calories,
  target,
}: {
  calories: number;
  target: number;
}) {
  const size = 220;
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(calories / target, 1);
  const offset = circumference * (1 - progress);
  const cx = size / 2;
  const cy = size / 2;

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        {/* Track */}
        <Circle
          cx={cx} cy={cy} r={radius}
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Glow layers */}
        {progress > 0 && (
          <>
            <Circle
              cx={cx} cy={cy} r={radius}
              stroke={colors.primary}
              strokeWidth={strokeWidth + 18}
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              fill="none"
              opacity={0.1}
              rotation="-90"
              origin={`${cx},${cy}`}
            />
            <Circle
              cx={cx} cy={cy} r={radius}
              stroke={colors.primary}
              strokeWidth={strokeWidth + 8}
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              fill="none"
              opacity={0.25}
              rotation="-90"
              origin={`${cx},${cy}`}
            />
          </>
        )}
        {/* Main arc */}
        <Circle
          cx={cx} cy={cy} r={radius}
          stroke={colors.primary}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          fill="none"
          rotation="-90"
          origin={`${cx},${cy}`}
        />
      </Svg>
      {/* Center text */}
      <View style={{ alignItems: 'center' }}>
        <Text style={styles.ringCalories}>{calories}</Text>
        <Text style={styles.ringSublabel}>dari {target} kkal</Text>
      </View>
    </View>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const user = useUserStore((s) => s.user);
  const { getTodayEntries, loadFromStorage } = useDiaryStore();
  const { currentStreak, shieldUsedThisWeek, loadStreak } = useStreakStore();

  useEffect(() => {
    loadFromStorage();
    loadStreak();
  }, []);

  const entries = getTodayEntries();
  const totalCalories = entries.reduce((s, e) => s + e.calories, 0);
  const totalProtein = entries.reduce((s, e) => s + e.protein, 0);
  const totalCarbs = entries.reduce((s, e) => s + e.carbs, 0);
  const totalFat = entries.reduce((s, e) => s + e.fat, 0);

  const targetCalories = user?.daily_calorie_target ?? 2000;
  const macroTargets = calculateMacros(targetCalories);
  const scrollBottomPad = insets.bottom + 20 + 64 + 24;

  // Streak styling
  const streakColor =
    currentStreak >= 30 ? '#ef4444' :
    currentStreak >= 7  ? '#f97316' :
    currentStreak >= 3  ? colors.primary : 'rgba(255,255,255,0.35)';
  const streakBg =
    currentStreak >= 30 ? 'rgba(239,68,68,0.12)' :
    currentStreak >= 7  ? 'rgba(249,115,22,0.12)' :
    currentStreak >= 3  ? 'rgba(210,240,0,0.12)'  : 'rgba(255,255,255,0.06)';
  const streakBorder =
    currentStreak >= 30 ? 'rgba(239,68,68,0.3)' :
    currentStreak >= 7  ? 'rgba(249,115,22,0.3)' :
    currentStreak >= 3  ? 'rgba(210,240,0,0.3)'  : 'rgba(255,255,255,0.1)';

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: scrollBottomPad }]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ── */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{greeting()},</Text>
            <Text style={styles.name}>{user?.name ?? 'Sobat'} 👋</Text>
            <Text style={styles.dateText}>{formatDate(new Date())}</Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push('/(tabs)/profile')}
            style={styles.avatarBtn}
            activeOpacity={0.8}
          >
            <User color={colors.primary} size={18} strokeWidth={2} />
          </TouchableOpacity>
        </View>

        {/* ── Streak Pill ── */}
        <View style={styles.streakRow}>
          <View style={[styles.streakPill, { backgroundColor: streakBg, borderColor: streakBorder }]}>
            <Text style={styles.streakFlame}>{currentStreak > 0 ? '🔥' : '⚡'}</Text>
            <Text style={[styles.streakPillText, { color: streakColor }]}>
              {currentStreak > 0 ? `${currentStreak} hari streak` : 'Mulai streak harimu!'}
            </Text>
          </View>
          {currentStreak > 0 && !shieldUsedThisWeek && (
            <View style={styles.shieldPill}>
              <Text style={styles.shieldText}>🛡️ Shield</Text>
            </View>
          )}
        </View>

        {/* ── Calorie Ring Card ── */}
        <View style={styles.calorieCard}>
          <CalorieRing calories={totalCalories} target={targetCalories} />

          {/* Macro strip inside ring card */}
          <View style={styles.macroStrip}>
            {[
              { label: 'PROTEIN', value: totalProtein, target: macroTargets.protein, color: colors.protein },
              { label: 'KARBO',   value: totalCarbs,   target: macroTargets.carbs,   color: colors.carbs },
              { label: 'LEMAK',   value: totalFat,     target: macroTargets.fat,     color: colors.fat },
            ].map((macro, i, arr) => (
              <View key={macro.label} style={[
                styles.macroCol,
                i < arr.length - 1 && styles.macroColDivider
              ]}>
                <Text style={styles.macroLabel}>{macro.label}</Text>
                <Text style={[styles.macroValue, { color: macro.color }]}>{macro.value}g</Text>
                <View style={styles.macroBarTrack}>
                  <View style={[styles.macroBarFill, {
                    width: `${Math.min(macro.value / Math.max(macro.target, 1), 1) * 100}%` as any,
                    backgroundColor: macro.color,
                  }]} />
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* ── Scan CTA Card ── */}
        <TouchableOpacity
          onPress={() => router.push('/(tabs)/scan')}
          style={styles.scanCard}
          activeOpacity={0.85}
        >
          <View style={styles.scanIconBox}>
            <Camera color="#131313" size={20} strokeWidth={2.5} />
          </View>
          <View style={styles.scanTextCol}>
            <Text style={styles.scanCardTitle}>Scan Makanan</Text>
            <Text style={styles.scanCardSubtitle}>Foto & langsung tau nutrisinya</Text>
          </View>
          <ChevronRight color={colors.primary} size={18} strokeWidth={2.5} />
        </TouchableOpacity>

        {/* ── Today's Meals ── */}
        <View style={styles.mealsSection}>
          <View style={styles.mealsHeader}>
            <Text style={styles.sectionHeading}>Hari Ini</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/diary')}>
              <Text style={styles.lihatSemua}>LIHAT SEMUA</Text>
            </TouchableOpacity>
          </View>

          {entries.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>🍽️</Text>
              <Text style={styles.emptyTitle}>Belum ada catatan</Text>
              <Text style={styles.emptySubtitle}>Scan atau catat makananmu hari ini</Text>
            </View>
          ) : (
            entries.map((entry) => (
              <TouchableOpacity key={entry.id} style={styles.mealRow} activeOpacity={0.8}>
                {entry.image_url ? (
                  <Image source={{ uri: entry.image_url }} style={styles.mealThumb} />
                ) : (
                  <View style={styles.mealThumbPlaceholder}>
                    <Text style={{ fontSize: 22 }}>🍽️</Text>
                  </View>
                )}
                <View style={styles.mealInfo}>
                  <Text style={styles.mealName}>{entry.name}</Text>
                  <Text style={styles.mealSub}>
                    P:{entry.protein}g · K:{entry.carbs}g · L:{entry.fat}g
                  </Text>
                </View>
                <View style={styles.mealCalCol}>
                  <Text style={styles.mealCal}>{entry.calories}</Text>
                  <Text style={styles.mealCalUnit}>KKAL</Text>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#131313',
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },

  // ── Header ──
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginTop: 12,
    marginBottom: 16,
  },
  greeting: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 13,
    fontWeight: '500',
    letterSpacing: 0.2,
  },
  name: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
    marginTop: 2,
  },
  dateText: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 12,
    fontWeight: '500',
    marginTop: 3,
    textTransform: 'capitalize',
  },
  avatarBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1c1b1b',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ── Streak ──
  streakRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 20,
  },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  streakFlame: { fontSize: 15 },
  streakPillText: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: -0.1,
  },
  shieldPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(59,130,246,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(59,130,246,0.3)',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  shieldText: {
    color: '#3b82f6',
    fontSize: 12,
    fontWeight: '700',
  },

  // ── Calorie Ring ──
  calorieCard: {
    backgroundColor: '#1c1b1b',
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(210,240,0,0.15)',
    alignItems: 'center',
    paddingVertical: 28,
    marginBottom: 12,
    shadowColor: '#d2f000',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 4,
  },
  ringCalories: {
    color: '#ffffff',
    fontSize: 52,
    fontWeight: '800',
    letterSpacing: -2,
    lineHeight: 58,
  },
  ringSublabel: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 13,
    fontWeight: '500',
    marginTop: 2,
  },

  // ── Macro Strip (inside ring card) ──
  macroStrip: {
    flexDirection: 'row',
    width: '100%',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.07)',
    marginTop: 20,
    paddingTop: 16,
    paddingHorizontal: 8,
  },
  macroCol: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  macroColDivider: {
    borderRightWidth: 1,
    borderRightColor: 'rgba(255,255,255,0.07)',
  },
  macroLabel: {
    color: 'rgba(255,255,255,0.45)',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  macroValue: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  macroBarTrack: {
    width: '60%',
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 999,
    overflow: 'hidden',
    marginTop: 2,
  },
  macroBarFill: {
    height: 3,
    borderRadius: 999,
  },

  // ── Scan CTA ──
  scanCard: {
    backgroundColor: '#1c1b1b',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(210,240,0,0.2)',
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 24,
    shadowColor: '#d2f000',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 4,
  },
  scanIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanTextCol: { flex: 1, gap: 2 },
  scanCardTitle: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  scanCardSubtitle: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 12,
  },

  // ── Meals ──
  mealsSection: {},
  mealsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  sectionHeading: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  lihatSemua: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  mealRow: {
    backgroundColor: '#1c1b1b',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
  },
  mealThumb: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#2a2a2a',
  },
  mealThumbPlaceholder: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#2a2a2a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mealInfo: { flex: 1, gap: 4 },
  mealName: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  mealSub: {
    color: 'rgba(255,255,255,0.55)',
    fontSize: 12,
    fontWeight: '500',
  },
  mealCalCol: { alignItems: 'flex-end' },
  mealCal: {
    color: colors.primary,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  mealCalUnit: {
    color: 'rgba(255,255,255,0.3)',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.5,
  },

  // ── Empty ──
  emptyState: {
    backgroundColor: '#1c1b1b',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    borderRadius: 20,
    paddingVertical: 36,
    paddingHorizontal: 24,
    alignItems: 'center',
    gap: 6,
  },
  emptyIcon: { fontSize: 32, marginBottom: 4 },
  emptyTitle: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  emptySubtitle: {
    color: 'rgba(255,255,255,0.3)',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
});
