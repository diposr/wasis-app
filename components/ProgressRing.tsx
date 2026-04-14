import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colors } from '../lib/constants';

interface ProgressRingProps {
  progress: number; // 0 to 1
  size?: number;
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
  color?: string;
  glow?: boolean;
}

export default function ProgressRing({
  progress,
  size = 160,
  strokeWidth = 12,
  label,
  sublabel,
  color = colors.primary,
  glow = true,
}: ProgressRingProps) {
  const clamped = Math.min(Math.max(progress, 0), 1);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - clamped);

  const cx = size / 2;
  const cy = size / 2;

  const arcProps = {
    cx, cy, r: radius,
    fill: 'none' as const,
    strokeDasharray: circumference,
    strokeDashoffset,
    strokeLinecap: 'round' as const,
    rotation: '-90',
    origin: `${cx}, ${cy}`,
  };

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        {/* Background track */}
        <Circle
          cx={cx} cy={cy} r={radius}
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={strokeWidth}
          fill="none"
        />

        {/* Glow layers — only when progress > 0 and glow enabled */}
        {glow && clamped > 0 && (
          <>
            {/* Outermost diffused halo */}
            <Circle
              {...arcProps}
              stroke={color}
              strokeWidth={strokeWidth + 16}
              opacity={0.12}
            />
            {/* Mid bloom */}
            <Circle
              {...arcProps}
              stroke={color}
              strokeWidth={strokeWidth + 8}
              opacity={0.28}
            />
            {/* Inner bright corona */}
            <Circle
              {...arcProps}
              stroke={color}
              strokeWidth={strokeWidth + 3}
              opacity={0.55}
            />
          </>
        )}

        {/* Main progress arc */}
        <Circle
          {...arcProps}
          stroke={color}
          strokeWidth={strokeWidth}
        />
      </Svg>

      {label && (
        <View style={styles.labelContainer}>
          <Text style={styles.labelValue}>{label}</Text>
          {sublabel && <Text style={styles.labelSub}>{sublabel}</Text>}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  labelContainer: {
    alignItems: 'center',
  },
  labelValue: {
    color: colors.primary,
    fontSize: 48,
    fontWeight: '900',
    letterSpacing: -2,
    lineHeight: 52,
  },
  labelSub: {
    color: colors.textTertiary,
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 3,
  },
});
