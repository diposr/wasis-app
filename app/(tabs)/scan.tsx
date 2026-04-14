import { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Camera, Image as ImageIcon } from 'lucide-react-native';
import { colors } from '../../lib/constants';
import { useScanStore } from '../../stores/scanStore';

export default function ScanScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const { setImage } = useScanStore();

  async function pickFromCamera() {
    console.log('[Scan] Starting camera...');
    try {
      if (Platform.OS === 'web') {
        console.log('[Scan] Web platform detected. Camera requires HTTPS. Using gallery fallback.');
        return pickFromGallery();
      }

      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      console.log('[Scan] Permission status:', status);
      
      if (status !== 'granted') {
        Alert.alert('Izin Ditolak', 'Izinkan akses kamera di pengaturan perangkat Anda untuk scan makanan.');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.3,
        base64: true,
      });
      
      console.log('[Scan] Camera result canceled:', result.canceled);

      if (!result.canceled && result.assets && result.assets[0]) {
        handleImage(result.assets[0].uri, result.assets[0].base64);
      }
    } catch (error: any) {
      console.error('[Scan] Camera error:', error);
      Alert.alert('Kamera Error', error?.message || 'Gagal membuka kamera. Coba lagi.');
    }
  }

  async function pickFromGallery() {
    console.log('[Scan] Opening gallery...');
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        aspect: [4, 3],
        quality: 0.3,
        base64: true,
      });
      
      console.log('[Scan] Gallery result canceled:', result.canceled);

      if (!result.canceled && result.assets && result.assets[0]) {
        handleImage(result.assets[0].uri, result.assets[0].base64);
      }
    } catch (error: any) {
      console.error('[Scan] Gallery error:', error);
      Alert.alert('Galeri Error', error?.message || 'Gagal membuka galeri. Coba lagi.');
    }
  }

  function handleImage(uri: string, base64?: string | null) {
    if (!uri || !base64) {
      Alert.alert('Error', 'Data gambar tidak valid.');
      return;
    }
    
    setLoading(true);
    try {
      console.log('[Scan] Got image URI:', uri ? 'present' : 'missing');
      console.log('[Scan] Got base64:', base64 ? `${base64.length} chars` : 'missing');
      console.log('[Scan] Saving to store and navigating to scan-result...');
      
      setImage(uri, base64);
      console.log('[Scan] Store after setImage:', useScanStore.getState());
      
      router.push({
        pathname: '/scan-result',
        params: { hasImage: 'true' }
      });
    } catch (error: any) {
      console.error('[Scan] Navigation error:', error);
      Alert.alert('Navigasi Error', 'Gagal memproses gambar saat ini.');
    } finally {
      setLoading(false);
    }
  }


  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 150 }}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Scan Makanan</Text>
        <Text style={styles.subtitle}>
          Foto makananmu dan AI akan menganalisis kandungan gizinya secara instan.
        </Text>
      </View>

      {/* Viewfinder */}
      <View style={styles.viewfinderWrapper}>
        <View style={styles.viewfinder}>
          <View style={[styles.corner, styles.cornerTL]} />
          <View style={[styles.corner, styles.cornerTR]} />
          <View style={[styles.corner, styles.cornerBL]} />
          <View style={[styles.corner, styles.cornerBR]} />
          <View style={styles.viewfinderContent}>
            {loading ? (
              <ActivityIndicator color={colors.primary} size="large" />
            ) : (
              <>
                <Camera color="rgba(132,204,22,0.7)" size={56} strokeWidth={1.5} />
                <Text style={styles.viewfinderText}>
                  Posisikan makanan di dalam bingkai
                </Text>
              </>
            )}
          </View>
        </View>
      </View>

      {/* Tips */}
      <View style={styles.tips}>
        {[
          '✨ Terangi makanan dengan cahaya cukup',
          '🎯 Fokus pada hidangan utama',
          '📐 Ambil foto dari sudut atas (top-down)',
        ].map((tip) => (
          <Text key={tip} style={styles.tipText}>
            {tip}
          </Text>
        ))}
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <TouchableOpacity
          onPress={pickFromCamera}
          style={styles.primaryBtn}
          activeOpacity={0.85}
          disabled={loading}
        >
          <Camera color={colors.onPrimary} size={22} strokeWidth={2.5} />
          <Text style={styles.primaryBtnText}>Ambil Foto</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={pickFromGallery}
          style={styles.secondaryBtn}
          activeOpacity={0.85}
          disabled={loading}
        >
          <ImageIcon color={colors.onSurface} size={20} />
          <Text style={styles.secondaryBtnText}>Pilih dari Galeri</Text>
        </TouchableOpacity>
      </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 24,
  },
  header: {
    paddingTop: 32,
    marginBottom: 40,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: -0.8,
    marginBottom: 8,
  },
  subtitle: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 20,
  },
  viewfinderWrapper: {
    alignItems: 'center',
    marginBottom: 40,
  },
  viewfinder: {
    width: 280,
    height: 280,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  corner: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderColor: colors.primary,
    borderWidth: 4,
  },
  cornerTL: { top: 0, left: 0, borderRightWidth: 0, borderBottomWidth: 0, borderTopLeftRadius: 24 },
  cornerTR: { top: 0, right: 0, borderLeftWidth: 0, borderBottomWidth: 0, borderTopRightRadius: 24 },
  cornerBL: { bottom: 0, left: 0, borderRightWidth: 0, borderTopWidth: 0, borderBottomLeftRadius: 24 },
  cornerBR: { bottom: 0, right: 0, borderLeftWidth: 0, borderTopWidth: 0, borderBottomRightRadius: 24 },
  viewfinderContent: {
    alignItems: 'center',
    gap: 16,
    backgroundColor: 'transparent',
  },
  viewfinderText: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 200,
  },
  tips: {
    gap: 10,
    marginBottom: 32,
    paddingHorizontal: 8,
  },
  tipText: {
    color: colors.onSurfaceVariant,
    fontSize: 14,
    fontWeight: '500',
  },
  actions: {
    gap: 16,
    paddingBottom: 120,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: colors.primary,
    borderRadius: 999,
    paddingVertical: 18,
  },
  primaryBtnText: {
    color: colors.onPrimary,
    fontSize: 16,
    fontWeight: '800',
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: 999,
    paddingVertical: 16,
  },
  secondaryBtnText: {
    color: colors.onSurface,
    fontSize: 15,
    fontWeight: '700',
  },
});

