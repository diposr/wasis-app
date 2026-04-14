import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { colors, typography } from '../../lib/constants';
import Button from '../../components/ui/Button';

export default function AboutYou() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [gender, setGender] = useState<'male' | 'female' | null>(null);
  const [age, setAge] = useState('');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');

  const isValid =
    name.trim().length > 0 &&
    gender !== null &&
    Number(age) > 0 &&
    Number(height) > 0 &&
    Number(weight) > 0;

  function handleContinue() {
    router.push({
      pathname: '/(onboarding)/goal',
      params: { name: name.trim(), gender, age, height, weight },
    });
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 24 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Step indicator */}
          <View style={styles.stepRow}>
            {[1, 2, 3].map((s) => (
              <View
                key={s}
                style={[styles.stepDot, s === 1 && styles.stepDotActive]}
              />
            ))}
          </View>

          <Text style={styles.label}>Langkah 1 dari 3</Text>
          <Text style={styles.title}>Ceritakan tentang{"\n"}dirimu</Text>
          <Text style={styles.subtitle}>
            Kami butuh ini untuk menghitung kebutuhan kalori harianmu.
          </Text>

          {/* Name */}
          <Text style={styles.fieldLabel}>Nama</Text>
          <TextInput
            style={styles.input}
            placeholder="Masukkan namamu"
            placeholderTextColor={colors.textTertiary}
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
          />

          {/* Gender */}
          <Text style={styles.fieldLabel}>Jenis Kelamin</Text>
          <View style={styles.genderRow}>
            {(["male", "female"] as const).map((g) => (
              <TouchableOpacity
                key={g}
                onPress={() => setGender(g)}
                style={[
                  styles.genderBtn,
                  gender === g && styles.genderBtnActive,
                ]}
                activeOpacity={0.8}
              >
                <Text style={styles.genderIcon}>
                  {g === "male" ? "♂" : "♀"}
                </Text>
                <Text
                  style={[
                    styles.genderText,
                    gender === g && styles.genderTextActive,
                  ]}
                >
                  {g === "male" ? "Cowok" : "Cewek"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Age */}
          <Text style={styles.fieldLabel}>Usia</Text>
          <View style={styles.inputWithUnit}>
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="25"
              placeholderTextColor={colors.textTertiary}
              value={age}
              onChangeText={setAge}
              keyboardType="number-pad"
            />
            <Text style={styles.unit}>tahun</Text>
          </View>

          {/* Height */}
          <Text style={styles.fieldLabel}>Tinggi Badan</Text>
          <View style={styles.inputWithUnit}>
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="170"
              placeholderTextColor={colors.textTertiary}
              value={height}
              onChangeText={setHeight}
              keyboardType="number-pad"
            />
            <Text style={styles.unit}>cm</Text>
          </View>

          {/* Weight */}
          <Text style={styles.fieldLabel}>Berat Badan</Text>
          <View style={styles.inputWithUnit}>
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="65"
              placeholderTextColor={colors.textTertiary}
              value={weight}
              onChangeText={setWeight}
              keyboardType="decimal-pad"
            />
            <Text style={styles.unit}>kg</Text>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <Button
            title="Lanjut"
            onPress={handleContinue}
            disabled={!isValid}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  stepRow: {
    flexDirection: "row",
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
    fontWeight: "800",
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
  fieldLabel: {
    ...typography.labelStyle,
    color: colors.onSurfaceVariant,
    marginBottom: 8,
  },
  input: {
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: colors.onSurface,
    fontSize: 16,
    marginBottom: 20,
  },
  inputWithUnit: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 20,
  },
  unit: {
    color: colors.textTertiary,
    fontSize: 15,
    minWidth: 36,
  },
  genderRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 20,
  },
  genderBtn: {
    flex: 1,
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
    gap: 6,
  },
  genderBtnActive: {
    borderColor: colors.primary,
    backgroundColor: "#1A2A05", // Dark lime tint
  },
  genderIcon: {
    fontSize: 28,
    color: colors.onSurface,
  },
  genderText: {
    color: colors.onSurfaceVariant,
    fontSize: 14,
    fontWeight: "600",
  },
  genderTextActive: {
    color: colors.primary,
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 24,
    paddingTop: 12,
  },
});

