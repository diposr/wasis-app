import { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Plus } from 'lucide-react-native';
import { useDiaryStore } from '../../stores/diaryStore';
import { useUserStore } from '../../stores/userStore';
import { colors } from '../../lib/constants';
import { calculateMacros } from '../../lib/utils';
import type { FoodEntry } from '../../types';

const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack'] as const;
const MEAL_LABELS: Record<string, string> = {
  breakfast: 'Sarapan',
  lunch: 'Makan Siang',
  dinner: 'Makan Malam',
  snack: 'Camilan',
};
const MEAL_ICONS: Record<string, string> = {
  breakfast: '🌅',
  lunch: '☀️',
  dinner: '🌙',
  snack: '🍿',
};
const MEAL_EMPTY_TEXT: Record<string, string> = {
  breakfast: 'Belum ada sarapan nih, yuk mulai!',
  lunch: 'Makan siang dulu, gue gak mau kamu lapar 😤',
  dinner: 'Makan malam belum tercatat lo/gue.',
  snack: 'Belum ada camilan hari ini, sehat banget!',
};

// Generate a list of 7 days centered on today for the date strip
function buildDateStrip(selectedDate: Date) {
  const days = [];
  const DAY_LABELS = ['MIN', 'SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB'];
  for (let i = -3; i <= 3; i++) {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + i);
    days.push({
      date: d,
      dayLabel: DAY_LABELS[d.getDay()],
      dayNum: d.getDate(),
      key: d.toISOString().split('T')[0],
    });
  }
  return days;
}

export default function DiaryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const getEntriesByDate = useDiaryStore((s) => s.getEntriesByDate);
  const removeEntry = useDiaryStore((s) => s.removeEntry);
  const user = useUserStore((s) => s.user);

  const todayKey = new Date().toISOString().split('T')[0];
  const dateKey = selectedDate.toISOString().split('T')[0];
  const entries = getEntriesByDate(dateKey);
  const dateStrip = buildDateStrip(selectedDate);

  const totalCalories = entries.reduce((s, e) => s + e.calories, 0);
  const totalProtein = entries.reduce((s, e) => s + e.protein, 0);
  const totalCarbs = entries.reduce((s, e) => s + e.carbs, 0);
  const totalFat = entries.reduce((s, e) => s + e.fat, 0);

  const targetCalories = user?.daily_calorie_target ?? 2000;
  const macroTargets = calculateMacros(targetCalories);
  const remaining = Math.max(targetCalories - totalCalories, 0);

  function selectDay(date: Date) {
    if (date > new Date()) return; // no future dates
    setSelectedDate(date);
  }

  function getEntriesByMealType(mealType: string): FoodEntry[] {
    return entries.filter((e) => e.meal_type === mealType);
  }

  const scrollBottomPad = insets.bottom + 16 + 64 + 24;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* ── Header ── */}
      <View style={styles.pageHeader}>
        <Text style={styles.pageTitle}>Food Diary</Text>
      </View>

      {/* ── Horizontal Date Strip ── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.dateStripContent}
        style={styles.dateStrip}
      >
        {dateStrip.map((item) => {
          const isSelected = item.key === dateKey;
          const isFuture = item.date > new Date();
          return (
            <TouchableOpacity
              key={item.key}
              onPress={() => selectDay(item.date)}
              disabled={isFuture}
              activeOpacity={0.75}
              style={[
                styles.dateChip,
                isSelected && styles.dateChipActive,
                isFuture && styles.dateChipFuture,
              ]}
            >
              <Text style={[styles.dateDayLabel, isSelected && styles.dateDayLabelActive]}>
                {item.dayLabel}
              </Text>
              <Text style={[styles.dateDayNum, isSelected && styles.dateDayNumActive]}>
                {item.dayNum}
              </Text>
              {item.key === todayKey && !isSelected && (
                <View style={styles.todayDot} />
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: scrollBottomPad }]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Daily Summary Card ── */}
        <View style={styles.summaryCard}>
          {/* Eaten | mini ring visual | Remaining */}
          <View style={styles.summaryTopRow}>
            <View style={styles.summaryLeft}>
              <Text style={styles.summaryCalBig}>{totalCalories}</Text>
              <Text style={styles.summaryCalLabel}>EATEN</Text>
            </View>

            {/* Mini ring placeholder using bordered circle */}
            <View style={styles.miniRingWrapper}>
              <View style={[styles.miniRing, {
                borderColor: totalCalories > 0 ? colors.primary : colors.border
              }]}>
                <Text style={{ fontSize: 18 }}>⚡</Text>
              </View>
            </View>

            <View style={styles.summaryRight}>
              <Text style={[styles.summaryCalBig, { color: 'rgba(255,255,255,0.8)', fontWeight: '600' }]}>
                {remaining}
              </Text>
              <Text style={[styles.summaryCalLabel]}>
                REMAINING
              </Text>
            </View>
          </View>

          {/* Macro compact strip */}
          <View style={styles.macroStrip}>
            <Text style={styles.macroStripItem}>
              <Text style={{ color: colors.protein, fontWeight: '700' }}>P: {totalProtein}g</Text>
              {'  |  '}
              <Text style={{ color: colors.carbs, fontWeight: '700' }}>K: {totalCarbs}g</Text>
              {'  |  '}
              <Text style={{ color: colors.fat, fontWeight: '700' }}>L: {totalFat}g</Text>
            </Text>
          </View>
        </View>

        {/* ── Meals by type ── */}
        {MEAL_TYPES.map((mealType) => {
          const mealEntries = getEntriesByMealType(mealType);
          const mealCalories = mealEntries.reduce((s, e) => s + e.calories, 0);

          return (
            <View key={mealType} style={styles.mealSection}>
              {/* Section header */}
              <View style={styles.mealSectionHeader}>
                <View style={styles.mealSectionLeft}>
                  <Text style={styles.mealIcon}>{MEAL_ICONS[mealType]}</Text>
                  <Text style={styles.mealTypeLabel}>{MEAL_LABELS[mealType]}</Text>
                </View>
                <View style={styles.mealSectionRight}>
                  {mealCalories > 0 && (
                    <Text style={styles.mealCaloriesLabel}>{mealCalories} kkal</Text>
                  )}
                  <TouchableOpacity
                    onPress={() => router.push('/(tabs)/scan')}
                    style={styles.addIconBtn}
                    activeOpacity={0.7}
                  >
                    <Plus color={colors.textTertiary} size={16} strokeWidth={2.5} />
                  </TouchableOpacity>
                </View>
              </View>

              {mealEntries.length > 0 ? (
                mealEntries.map((entry) => (
                  <TouchableOpacity
                    key={entry.id}
                    style={styles.mealRow}
                    onLongPress={() => removeEntry(entry.id)}
                    activeOpacity={0.8}
                  >
                    {entry.image_url ? (
                      <Image source={{ uri: entry.image_url }} style={styles.mealThumb} />
                    ) : (
                      <View style={styles.mealThumbPlaceholder}>
                        <Text style={{ fontSize: 20 }}>🍽️</Text>
                      </View>
                    )}
                    <View style={styles.mealInfo}>
                      <Text style={styles.mealName}>{entry.name}</Text>
                      <Text style={styles.mealMacros}>
                        {entry.calories} kkal · P{entry.protein}g
                      </Text>
                    </View>
                    <Text style={styles.mealCal}>{entry.calories}</Text>
                  </TouchableOpacity>
                ))
              ) : (
                /* Dashed empty state with + button */
                <TouchableOpacity
                  onPress={() => router.push('/(tabs)/scan')}
                  style={styles.emptyMeal}
                  activeOpacity={0.7}
                >
                  <View style={styles.emptyPlusCircle}>
                    <Text style={styles.emptyPlusText}>+</Text>
                  </View>
                  <Text style={styles.emptyMealText}>{MEAL_EMPTY_TEXT[mealType]}</Text>
                </TouchableOpacity>
              )}
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  // ── Page Header ──
  pageHeader: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
  },
  pageTitle: {
    color: '#ffffff',
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: -0.8,
    textShadowColor: 'rgba(132, 204, 22, 0.3)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 12,
  },

  // ── Date Strip ──
  dateStrip: {
    flexGrow: 0,
    marginBottom: 4,
  },
  dateStripContent: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
  },
  dateChip: {
    width: 52,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 14,
    position: 'relative',
  },
  dateChipActive: {
    backgroundColor: colors.primary,
  },
  dateChipFuture: {
    opacity: 0.2,
  },
  dateDayLabel: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  dateDayLabelActive: {
    color: '#000000',
  },
  dateDayNum: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 18,
    fontWeight: '800',
  },
  dateDayNumActive: {
    color: '#000000',
  },
  todayDot: {
    position: 'absolute',
    bottom: 3,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.primary,
  },

  // ── Summary Card ──
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  summaryCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(210,240,0,0.15)',
    padding: 18,
    marginBottom: 20,
    shadowColor: '#d2f000',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 3,
  },
  summaryTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  summaryLeft: {
    flex: 1,
  },
  summaryRight: {
    flex: 1,
    alignItems: 'flex-end',
  },
  summaryCalBig: {
    color: '#ffffff',
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -1,
    lineHeight: 32,
  },
  summaryCalLabel: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.8,
    marginTop: 2,
  },
  miniRingWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  miniRing: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  macroStrip: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 12,
  },
  macroStripItem: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.75)',
    fontWeight: '500',
  },

  // ── Meal Sections ──
  mealSection: {
    marginBottom: 24,
  },
  mealSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  mealSectionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  mealSectionRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  mealIcon: {
    fontSize: 18,
  },
  mealTypeLabel: {
    color: colors.textSecondary,
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  mealCaloriesLabel: {
    color: colors.textTertiary,
    fontSize: 12,
    fontWeight: '600',
  },
  addIconBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ── Meal Row ──
  mealRow: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 12,
    marginBottom: 8,
  },
  mealThumb: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: colors.surfaceContainerLow,
  },
  mealThumbPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: colors.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mealInfo: {
    flex: 1,
    gap: 4,
  },
  mealName: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  mealMacros: {
    color: colors.textTertiary,
    fontSize: 12,
    fontWeight: '500',
  },
  mealCal: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '800',
  },

  // ── Empty Meal (dashed) ──
  emptyMeal: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(210,240,0,0.3)',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 4,
  },
  emptyPlusCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(210,240,0,0.1)',
    borderWidth: 1,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyPlusText: {
    color: colors.primary,
    fontSize: 20,
    lineHeight: 22,
    fontWeight: '700',
  },
  emptyMealText: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 13,
    fontWeight: '500',
    flex: 1,
  },
});
