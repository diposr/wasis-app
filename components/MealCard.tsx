import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, typography } from '../lib/constants';
import type { FoodEntry } from '../types';

interface MealCardProps {
  entry: FoodEntry;
  onPress?: () => void;
}

export default function MealCard({ entry, onPress }: MealCardProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={styles.container}
    >
      <View style={styles.topRow}>
        {entry.image_url ? (
          <Image
            source={{ uri: entry.image_url }}
            style={styles.image}
          />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Text style={styles.imageIcon}>🍽️</Text>
          </View>
        )}
        <View style={styles.headerInfo}>
          <Text style={styles.name}>
            {entry.name}
          </Text>
          <Text style={styles.details}>
            {entry.meal_type} · {entry.portion}g
          </Text>
        </View>
        <View style={styles.calorieContainer}>
          <Text style={styles.calorieValue}>
            {entry.calories}
          </Text>
          <Text style={styles.calorieUnit}>
            kcal
          </Text>
        </View>
      </View>

      <View style={styles.macroRow}>
        {[
          { label: 'P', value: entry.protein, color: colors.protein },
          { label: 'C', value: entry.carbs, color: colors.carbs },
          { label: 'F', value: entry.fat, color: colors.fat },
        ].map(({ label, value, color }) => (
          <View key={label} style={styles.macroItem}>
            <View style={[styles.macroDot, { backgroundColor: color }]} />
            <Text style={styles.macroText}>
              {label} {value}g
            </Text>
          </View>
        ))}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  image: {
    width: 60,
    height: 60,
    borderRadius: 14,
    marginRight: 14,
  },
  imagePlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 14,
    marginRight: 14,
    backgroundColor: colors.surfaceContainerHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageIcon: {
    fontSize: 24,
  },
  headerInfo: {
    flex: 1,
  },
  name: {
    color: colors.onSurface,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  details: {
    color: colors.onSurfaceVariant,
    fontSize: 13,
    textTransform: 'capitalize',
  },
  calorieContainer: {
    alignItems: 'flex-end',
  },
  calorieValue: {
    color: colors.primary,
    fontSize: 18,
    fontWeight: '800',
  },
  calorieUnit: {
    ...typography.labelStyle,
    color: colors.textTertiary,
    fontSize: 10,
  },
  macroRow: {
    flexDirection: 'row',
    marginTop: 16,
    gap: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.outlineVariant,
  },
  macroItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  macroDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  macroText: {
    color: colors.onSurfaceVariant,
    fontSize: 12,
    fontWeight: '600',
  },
});
