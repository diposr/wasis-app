import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../lib/constants';

interface MacroBarProps {
  label: string;
  current: number;
  target: number;
  color: string;
  unit?: string;
}

export default function MacroBar({
  label,
  current,
  target,
  color,
  unit = 'g',
}: MacroBarProps) {
  const progress = Math.min(current / target, 1);

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        {/* Color dot + label */}
        <View style={styles.labelRow}>
          <View style={[styles.dot, { backgroundColor: color }]} />
          <Text style={styles.label}>{label}</Text>
        </View>
        {/* Value */}
        <Text style={styles.value}>
          <Text style={styles.current}>{current}</Text>
          <Text style={styles.separator}> / </Text>
          <Text style={styles.target}>{target}{unit}</Text>
        </Text>
      </View>
      {/* Track */}
      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            { width: `${progress * 100}%`, backgroundColor: color },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 14,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  label: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  value: {
    fontSize: 12,
  },
  current: {
    color: colors.textPrimary,
    fontWeight: '700',
  },
  separator: {
    color: colors.textTertiary,
  },
  target: {
    color: colors.textTertiary,
  },
  track: {
    height: 5,
    backgroundColor: colors.surfaceLight,
    borderRadius: 999,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 999,
  },
});
