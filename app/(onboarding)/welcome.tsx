import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { colors, typography, effects } from '../../lib/constants';
import Button from '../../components/ui/Button';

export default function Welcome() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Logo Area */}
        <View style={styles.logoContainer}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoIcon}>📸</Text>
          </View>
        </View>

        <View style={styles.badge}>
          <Text style={styles.badgeText}>AI-Powered Nutrition</Text>
        </View>

        <Text style={styles.title}>Wasis</Text>

        <View style={styles.taglineRow}>
          <Text style={styles.taglineBase}>Scan. Track. </Text>
          <Text style={styles.taglineHighlight}>Flex.</Text>
        </View>

        <View style={styles.divider} />

        <Text style={styles.subtitle}>
          Scan your food, track your macros,{"\n"}and flex your progress.
        </Text>
      </View>

      <View style={styles.footer}>
        <Button
          title="Mulai"
          onPress={() => router.push('/(onboarding)/about-you')}
        />
        <Text style={styles.footerText}>
          Built for Indonesians who take their health seriously.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  logoContainer: {
    marginBottom: 40,
    ...effects.primaryGlow,
  },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.surfaceContainerHigh,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.primary,
  },
  logoIcon: {
    fontSize: 48,
  },
  badge: {
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 6,
    marginBottom: 20,
  },
  badgeText: {
    ...typography.labelStyle,
    color: colors.onSurfaceVariant,
  },
  title: {
    color: colors.primary,
    fontSize: 72,
    fontWeight: '800',
    fontStyle: 'italic',
    letterSpacing: -2,
    lineHeight: 80,
  },
  taglineRow: {
    flexDirection: 'row',
    marginTop: 8,
  },
  taglineBase: {
    color: colors.onSurface,
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: 1,
  },
  taglineHighlight: {
    color: colors.primary,
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: 1,
  },
  divider: {
    width: 48,
    height: 3,
    backgroundColor: colors.primary,
    borderRadius: 2,
    marginVertical: 28,
    ...effects.subtleGlow,
  },
  subtitle: {
    color: colors.onSurfaceVariant,
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 26,
  },
  footer: {
    paddingHorizontal: 32,
    paddingBottom: 32,
    gap: 16,
  },
  footerText: {
    color: colors.textTertiary,
    fontSize: 13,
    textAlign: 'center',
  },
});

