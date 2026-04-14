import { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Animated,
  Easing,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowLeft, Check, AlertCircle, Edit2 } from 'lucide-react-native';
import { useDiaryStore } from '../stores/diaryStore';
import { useScanStore } from '../stores/scanStore';
import { useStreakStore } from '../stores/streakStore';
import { useUserStore } from '../stores/userStore';
import { colors, typography, effects } from '../lib/constants';
import { generateId } from '../lib/utils';
import { analyzeFoodImage } from '../lib/gemini';
import { supabase } from '../lib/supabase';
import type { FoodEntry } from '../types';

const MEAL_TYPES = [
  { id: 'breakfast', label: 'Sarapan', icon: '🌅' },
  { id: 'lunch', label: 'Makan Siang', icon: '☀️' },
  { id: 'dinner', label: 'Makan Malam', icon: '🌙' },
  { id: 'snack', label: 'Camilan', icon: '🍎' },
] as const;

export default function ScanResult() {
  const router = useRouter();
  const { imageUri, imageBase64, clearImage } = useScanStore();
  const addEntry = useDiaryStore((s) => s.addEntry);
  const checkAndUpdateStreak = useStreakStore((s) => s.checkAndUpdateStreak);

  const [analyzing, setAnalyzing] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<any | null>(null);
  const [mealType, setMealType] = useState<FoodEntry['meal_type']>('lunch');
  const [saved, setSaved] = useState(false);

  // Scan line animation
  const scanAnim = useRef(new Animated.Value(0)).current;

  const isMounted = useRef(true);
  useEffect(() => {
    return () => { isMounted.current = false; };
  }, []);

  useEffect(() => {
    if (analyzing) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(scanAnim, {
            toValue: 1,
            duration: 2000,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(scanAnim, {
            toValue: 0,
            duration: 2000,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      scanAnim.stopAnimation();
    }
  }, [analyzing]);

  useEffect(() => {
    async function performAnalysis() {
      if (saved) return; // Guard to prevent false validation errors on router.replace unmount
      
      console.log('[ScanResult] Received params:', { imageUri, imageBase64: imageBase64 ? 'present' : 'missing' });
      
      if (!imageBase64) {
        router.replace('/(tabs)/scan'); // redirect back to scan tab
        return;
      }

      if (imageBase64 === 'demo_mode_trigger') {
        console.log('[ScanResult] Running in Demo Mode (Mock Data API Bypass)');
        // Simulate network delay
        setTimeout(() => {
          setResult({
            name: 'Nasi Goreng Spesial',
            calories: 650,
            protein: 18,
            carbs: 85,
            fat: 25,
            portion: 350,
            insight: 'Comfort food level max! 🍛 Walaupun enak, kurangin makanan berminyak di porsi selanjutnya ya bestie.',
            confidence: 0.95,
          });
          setAnalyzing(false);
        }, 2000);
        return;
      }

      try {
        const analysis = await analyzeFoodImage(imageBase64);
        setResult(analysis);
      } catch (err: any) {
        console.error('[ScanResult] Gemini API Error:', err);
        setError(err.message || 'Gagal menganalisis makanan. Coba lagi.');
      } finally {
        setAnalyzing(false);
      }
    }

    performAnalysis();
  }, [imageBase64, saved]);

  function updateField(field: string, value: string) {
    if (!result) return;
    setResult((prev: any) => ({
      ...prev,
      [field]: field === 'name' ? value : Number(value.replace(/[^0-9]/g, '')) || 0,
    }));
  }

  async function handleAdd() {
    if (!result) return;
    
    console.log('[handleAdd] Starting...');
    
    const entry: FoodEntry = {
      id: generateId(),
      name: result.name,
      calories: Number(result.calories) || 0,
      protein: Number(result.protein) || 0,
      carbs: Number(result.carbs) || 0,
      fat: Number(result.fat) || 0,
      portion: Number(result.portion) || 0,
      meal_type: mealType,
      image_url: imageUri || undefined,
      created_at: new Date().toISOString(),
    };
    
    // 1. Add to local state
    await addEntry(entry);
    
    // 2. Extract auth state securely from Zustand memory (Bypass Supabase network lock)
    const { user } = useUserStore.getState();
    const userId = user?.id;
    if (!userId) {
      setError('Sesi habis, silakan login ulang');
      return;
    }
    
    // Create a mock userContext object to satisfy the rest of the flow cleanly
    const userContext = { id: userId };
    console.log('[handleAdd] User from store:', userId);
    
    // 3. Independent Image Upload (Never blocks save)
    let finalImageUrl: string | null = (imageUri && imageUri.startsWith('http')) ? imageUri : null;
    
    try {
      const { imageBase64 } = useScanStore.getState();
      console.log('[Upload] imageBase64 available:', !!imageBase64);
      console.log('[Upload] imageBase64 length:', imageBase64?.length);
      if (imageBase64 && imageBase64 !== 'missing') {
        console.log('[Upload] Starting upload to Supabase Storage...');
        const fileName = `${userContext.id}/${Date.now()}.jpg`;
        const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, '');
        const { decode } = await import('base64-arraybuffer');
        
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('meal-images')
          .upload(fileName, decode(base64Data), {
            contentType: 'image/jpeg',
            upsert: false,
          });
          
        console.log('[Upload] Upload result:', { uploadData, uploadError });
        
        if (uploadError) {
          console.warn('[Upload] Image upload failed:', uploadError.message);
        } else if (uploadData) {
          const { data: { publicUrl } } = supabase.storage
            .from('meal-images')
            .getPublicUrl(uploadData.path);
          finalImageUrl = publicUrl;
          console.log('[Upload] Final image URL:', finalImageUrl);
        }
      } else {
        console.warn('[Upload] No imageBase64 found in store — skipping upload');
      }
    } catch (uploadErr) {
      console.warn('[handleAdd] Image upload network failed, continuing without image:', uploadErr);
    }
    
    // 4. Guaranteed DB Meal Commit
    try {
      const mealData = {
        id: entry.id,
        user_id: userContext.id,
        name: entry.name,
        meal_type: entry.meal_type,
        calories: entry.calories,
        protein: entry.protein,
        carbs: entry.carbs,
        fat: entry.fat,
        portion: entry.portion.toString(),
        image_url: finalImageUrl,
        ai_confidence: result.confidence || null,
        logged_at: entry.created_at,
      };
      console.log('[handleAdd] Inserting meal:', mealData);
      
      const { data, error } = await supabase.from('meals').insert(mealData).select();
      console.log('[handleAdd] Insert result:', { data, error });

      if (error) {
        console.error('[handleAdd] Supabase Insert Error:', error.message);
        setError(`Gagal menyimpan ke database: ${error.message}`);
        return;
      } else {
        console.log('[handleAdd] Supabase Insert Success! Meal ID:', entry.id);
      }
    } catch (e: any) {
      console.error('[handleAdd] CAUGHT ERROR:', e);
      setError(`Gagal memproses data: ${e.message || e}`);
      return;
    }

    // Attempt Streak System Logic Check asynchronously before unmounting
    console.log('[handleAdd] Triggering checkAndUpdateStreak...');
    try {
      await checkAndUpdateStreak();
    } catch (streakErr) {
      console.error('[handleAdd] Streak update failed, but meal is saved:', streakErr);
    }

    setSaved(true);
  }

  useEffect(() => {
    // Only log, never clear on mount to safely bridge the Zustand state memory map
    console.log('[ScanResult] Mounted, store state:', { imageUri, imageBase64: imageBase64 ? 'present' : 'missing' });
  }, [imageUri, imageBase64]);

  const translateY = scanAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 220], // Matches image height
  });

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.replace('/(tabs)')}
          style={styles.backBtn}
          activeOpacity={0.7}
        >
          <ArrowLeft color={colors.onSurfaceVariant} size={22} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Hasil Analisis</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Image Card with Scan Line */}
        <View style={styles.imageCard}>
          {imageUri ? (
            <View style={styles.imageWrapper}>
              <Image 
                source={{ 
                  uri: imageUri === 'demo_mode' 
                    ? 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=400&q=80' 
                    : imageUri 
                }} 
                style={styles.foodImage} 
              />
              {analyzing && (
                <Animated.View style={[styles.scanLine, { transform: [{ translateY }] }]}>
                  <View style={styles.scanLineGlow} />
                </Animated.View>
              )}
            </View>
          ) : (
            <View style={styles.foodImagePlaceholder}>
              <Text style={{ fontSize: 48 }}>🍽️</Text>
            </View>
          )}
        </View>

        {analyzing ? (
          <View style={styles.stateCard}>
            <ActivityIndicator color={colors.primary} size="large" />
            <Text style={styles.stateText}>AI sedang menganalisis makananmu...</Text>
            <Text style={styles.stateSubtext}>
              Mendeteksi bahan, porsi, dan nilai gizi
            </Text>
          </View>
        ) : error ? (
          <View style={[styles.stateCard, { borderColor: colors.danger }]}>
            <AlertCircle color={colors.danger} size={32} />
            <Text style={[styles.stateText, { color: colors.danger }]}>Oops! Terjadi kesalahan</Text>
            <Text style={styles.stateSubtext}>{error}</Text>
            <TouchableOpacity 
              onPress={() => router.replace('/(tabs)')}
              style={styles.retryBtn}
            >
              <Text style={styles.retryBtnText}>Coba Foto Lagi</Text>
            </TouchableOpacity>
          </View>
        ) : result ? (
          <>
            {/* AI badge */}
            <View style={styles.aiBadge}>
              <Text style={styles.aiBadgeText}>✨ Smart Analysis</Text>
            </View>

            {/* Food name */}
            <View style={styles.editableRow}>
              <TextInput
                style={styles.foodNameInput}
                value={result.name}
                onChangeText={(val) => updateField('name', val)}
                placeholder="Nama Makanan"
                placeholderTextColor={colors.textTertiary}
              />
              <Edit2 color={colors.textTertiary} size={16} />
            </View>
            <Text style={styles.foodInsights}>{result.insight}</Text>

            {/* Calorie highlight */}
            <View style={styles.calorieCard}>
              <View style={{ flex: 1 }}>
                <View style={[styles.editableRow, { marginBottom: 4 }]}>
                  <TextInput
                    style={styles.calorieValueInput}
                    value={String(result.calories)}
                    onChangeText={(val) => updateField('calories', val)}
                    keyboardType="numeric"
                    maxLength={4}
                  />
                  <Text style={styles.calorieUnit}> kkal</Text>
                  <Edit2 color={colors.primary} size={16} style={{ marginLeft: 8 }} />
                </View>
                <View style={styles.editableRow}>
                  <Text style={styles.portionLabel}>Per porsi: </Text>
                  <TextInput
                    style={styles.portionInput}
                    value={String(result.portion)}
                    onChangeText={(val) => updateField('portion', val)}
                    keyboardType="numeric"
                    maxLength={4}
                  />
                  <Text style={styles.portionLabel}>g</Text>
                  <Edit2 color={colors.textTertiary} size={12} style={{ marginLeft: 6 }} />
                </View>
              </View>
              <View style={styles.calorieIconContainer}>
                <Text style={{ fontSize: 24 }}>🔥</Text>
              </View>
            </View>

            {/* Macros */}
            <Text style={styles.sectionLabel}>Nutrisi Makro (Edit jika perlu)</Text>
            <View style={styles.macroGrid}>
              {[
                { key: 'protein', label: 'Protein', value: result.protein, color: colors.protein, icon: '🥩' },
                { key: 'carbs', label: 'Karbo', value: result.carbs, color: colors.carbs, icon: '🍚' },
                { key: 'fat', label: 'Lemak', value: result.fat, color: colors.fat, icon: '🥑' },
              ].map(({ key, label, value, color, icon }) => (
                <View key={label} style={styles.macroItem}>
                  <Text style={styles.macroItemIcon}>{icon}</Text>
                  <View style={styles.editableMacroRow}>
                    <TextInput
                      style={[styles.macroItemValueInput, { color }]}
                      value={String(value)}
                      onChangeText={(val) => updateField(key, val)}
                      keyboardType="numeric"
                      maxLength={3}
                    />
                    <Text style={[styles.macroItemValueInput, { color }]}>g</Text>
                  </View>
                  <Text style={styles.macroItemLabel}>{label}</Text>
                </View>
              ))}
            </View>

            {/* Meal type */}
            <Text style={styles.sectionLabel}>Tambahkan ke Diary</Text>
            <View style={styles.mealTypeRow}>
              {MEAL_TYPES.map((mt) => (
                <TouchableOpacity
                  key={mt.id}
                  onPress={() => setMealType(mt.id)}
                  activeOpacity={0.8}
                  style={[
                    styles.mealTypeBtn,
                    mealType === mt.id && styles.mealTypeBtnActive,
                  ]}
                >
                  <Text style={styles.mealTypeIcon}>{mt.icon}</Text>
                  <Text
                    style={[
                      styles.mealTypeLabel,
                      mealType === mt.id && styles.mealTypeLabelActive,
                    ]}
                  >
                    {mt.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        ) : null}
      </ScrollView>

      {/* CTA */}
      {!analyzing && result && (
        <View style={styles.footer}>
          {saved ? (
            <View style={{ gap: 12 }}>
              <View style={styles.savedRow}>
                <Check color={colors.primary} size={24} />
                <Text style={styles.savedText}>Berhasil disimpan!</Text>
              </View>
              <TouchableOpacity 
                onPress={() => {
                  const encodedName = encodeURIComponent(result.name);
                  const img = encodeURIComponent(imageUri || '');
                  router.push(`/share-card?name=${encodedName}&calories=${result.calories}&protein=${result.protein}&carbs=${result.carbs}&fat=${result.fat}&imageUri=${img}`);
                }}
                style={[styles.addBtn, { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.primary, paddingVertical: 14, marginTop: 12 }]}
              >
                <Text style={[styles.addBtnText, { color: colors.primary }]}>Bagikan ke Story</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  clearImage();
                  router.replace('/(tabs)');
                }}
                style={{ paddingVertical: 10, alignItems: 'center' }}
              >
                <Text style={{ color: colors.textTertiary, fontWeight: '600', fontSize: 13 }}>Kembali ke Beranda</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={{ gap: 10 }}>
              <TouchableOpacity
                onPress={handleAdd}
                style={styles.addBtn}
                activeOpacity={0.85}
              >
                <Text style={styles.addBtnText}>Catat Makan Sekarang</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  const encodedName = encodeURIComponent(result.name);
                  const img = encodeURIComponent(imageUri || '');
                  router.push(`/share-card?name=${encodedName}&calories=${result.calories}&protein=${result.protein}&carbs=${result.carbs}&fat=${result.fat}&imageUri=${img}`);
                }}
                style={[styles.addBtn, { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.primary, paddingVertical: 14 }]}
                activeOpacity={0.85}
              >
                <Text style={[styles.addBtnText, { color: colors.primary }]}>👀 Preview Share Card</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}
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
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceContainer,
    borderRadius: 20,
  },
  headerTitle: {
    ...typography.labelStyle,
    color: colors.onSurface,
    fontSize: 14,
  },
  imageCard: {
    marginVertical: 16,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  imageWrapper: {
    width: '100%',
    height: 220,
    position: 'relative',
  },
  foodImage: {
    width: '100%',
    height: '100%',
  },
  scanLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: colors.primary,
    zIndex: 10,
  },
  scanLineGlow: {
    position: 'absolute',
    top: -10,
    left: 0,
    right: 0,
    height: 20,
    backgroundColor: 'rgba(210, 240, 0, 0.2)',
  },
  foodImagePlaceholder: {
    width: '100%',
    height: 220,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stateCard: {
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    gap: 12,
  },
  stateText: {
    color: colors.onSurface,
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  stateSubtext: {
    color: colors.textTertiary,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
  retryBtn: {
    marginTop: 12,
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: colors.surfaceContainerHigh,
    borderRadius: 12,
  },
  retryBtnText: {
    color: colors.onSurface,
    fontSize: 14,
    fontWeight: '600',
  },
  aiBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(210, 240, 0, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(210, 240, 0, 0.3)',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginBottom: 12,
  },
  aiBadgeText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  editableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  foodNameInput: {
    flex: 1,
    color: colors.onSurface,
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -1,
    marginBottom: 4,
    padding: 0, 
  },
  foodInsights: {
    color: colors.onSurfaceVariant,
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 24,
    fontStyle: 'italic',
  },
  calorieCard: {
    backgroundColor: colors.surfaceContainerHigh,
    borderRadius: 20,
    padding: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
    ...effects.subtleGlow,
  },
  calorieValueInput: {
    color: colors.primary,
    fontSize: 48,
    fontWeight: '800',
    letterSpacing: -2,
    lineHeight: 52,
    padding: 0,
    minWidth: 60,
  },
  calorieUnit: {
    color: colors.textTertiary,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 4,
    marginTop: 18,
  },
  portionLabel: {
    color: colors.textTertiary,
    fontSize: 14,
    fontWeight: '600',
  },
  portionInput: {
    color: colors.onSurface,
    fontSize: 14,
    fontWeight: '700',
    padding: 0,
    minWidth: 24,
    borderBottomWidth: 1,
    borderBottomColor: colors.outlineVariant,
    textAlign: 'center',
  },
  calorieIconContainer: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: 'rgba(210, 240, 0, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  macroGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 24,
  },
  macroItem: {
    flex: 1,
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: 18,
    padding: 16,
    alignItems: 'center',
    gap: 6,
  },
  macroItemIcon: {
    fontSize: 20,
    marginBottom: 2,
  },
  editableMacroRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceContainerHighest,
  },
  macroItemValueInput: {
    fontSize: 18,
    fontWeight: '800',
    padding: 0,
    textAlign: 'center',
    minWidth: 28,
  },
  macroItemLabel: {
    ...typography.labelStyle,
    color: colors.textTertiary,
    fontSize: 9,
  },
  sectionLabel: {
    ...typography.labelStyle,
    color: colors.textTertiary,
    marginBottom: 12,
  },
  mealTypeRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  mealTypeBtn: {
    flex: 1,
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    gap: 4,
  },
  mealTypeBtnActive: {
    borderColor: colors.primary,
    backgroundColor: 'rgba(210, 240, 0, 0.05)',
  },
  mealTypeIcon: {
    fontSize: 18,
  },
  mealTypeLabel: {
    color: colors.textTertiary,
    fontSize: 11,
    fontWeight: '700',
  },
  mealTypeLabelActive: {
    color: colors.primary,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingBottom: 40,
    paddingTop: 16,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.outlineVariant,
  },
  addBtn: {
    backgroundColor: colors.primary,
    borderRadius: 9999,
    paddingVertical: 20,
    alignItems: 'center',
    ...effects.buttonGlow,
  },
  addBtnText: {
    color: colors.onPrimary,
    fontSize: 16,
    fontWeight: '800',
  },
  savedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  savedText: {
    color: colors.primary,
    fontSize: 18,
    fontWeight: '700',
  },
});
