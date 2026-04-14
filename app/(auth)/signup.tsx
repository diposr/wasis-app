import { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { supabase } from '../../lib/supabase';
import { colors } from '../../lib/constants';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { useUserStore } from '../../stores/userStore';

export default function SignupScreen() {
  const router = useRouter();
  const loadFromStorage = useUserStore(s => s.loadFromStorage);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSignup() {
    if (!email || !password || !confirmPassword) {
      setError('Mohon lengkapi semua kolom.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Password dan konfirmasi password tidak cocok.');
      return;
    }
    
    setLoading(true);
    setError(null);
    
    const { error: signUpError } = await supabase.auth.signUp({
      email,
      password,
    });
    
    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
      return;
    }

    // Refresh state and navigate back to root to trigger index redirection
    await loadFromStorage();
    setLoading(false);
    router.replace('/');
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <Text style={styles.title}>Daftar Akun Baru 🚀</Text>
            <Text style={styles.subtitle}>Bergabunglah dengan komunitas Wasis dan mulai perjalanan nutrisimu.</Text>
          </View>

          <View style={styles.formContainer}>
            <Input
              label="ALAMAT EMAIL"
              placeholder="nama@email.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
            />
            
            <Input
              label="PASSWORD"
              placeholder="Buat password baru"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            <Input
              label="KONFIRMASI PASSWORD"
              placeholder="Ulangi password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry
            />

            {error && <Text style={styles.errorText}>{error}</Text>}

            <Button
              onPress={handleSignup}
              title={loading ? "Mendaftar..." : "Daftar"}
              className="mt-4"
              disabled={loading}
            />

            <TouchableOpacity 
              style={styles.linkContainer}
              onPress={() => router.push('/(auth)/login')}
              activeOpacity={0.7}
            >
              <Text style={styles.linkText}>
                Sudah punya akun? <Text style={styles.linkHighlight}>Masuk</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
    paddingBottom: 40,
  },
  header: {
    marginBottom: 40,
    marginTop: Platform.OS === 'ios' ? 0 : 40,
  },
  title: {
    color: colors.onSurface,
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -1,
    marginBottom: 8,
  },
  subtitle: {
    color: colors.onSurfaceVariant,
    fontSize: 15,
    lineHeight: 22,
  },
  formContainer: {
    width: '100%',
  },
  errorText: {
    color: colors.danger,
    fontSize: 14,
    marginBottom: 16,
    textAlign: 'center',
    fontWeight: '500',
  },
  linkContainer: {
    marginTop: 24,
    alignItems: 'center',
    paddingVertical: 12,
  },
  linkText: {
    color: colors.onSurfaceVariant,
    fontSize: 14,
  },
  linkHighlight: {
    color: colors.primary,
    fontWeight: '700',
  },
});
