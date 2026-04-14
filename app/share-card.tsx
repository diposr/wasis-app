import React, { useRef, useState } from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, PanResponder, Animated, ActivityIndicator, Dimensions, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { colors, typography } from '../lib/constants';
import { useScanStore } from '../stores/scanStore';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width;
const CARD_HEIGHT = (width * 16) / 9; // 9:16 aspect ratio

const DraggablePill = ({ text, color, initialX, initialY }: any) => {
  const pan = useRef(new Animated.ValueXY({ x: initialX, y: initialY })).current;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: Animated.event(
        [null, { dx: pan.x, dy: pan.y }],
        { useNativeDriver: false }
      ),
      onPanResponderGrant: () => {
        pan.setOffset({
          x: (pan.x as any)._value,
          y: (pan.y as any)._value,
        });
        pan.setValue({ x: 0, y: 0 });
      },
      onPanResponderRelease: () => {
        pan.flattenOffset();
      },
    })
  ).current;

  return (
    <Animated.View
      {...panResponder.panHandlers}
      style={[
        pan.getLayout(),
        styles.pillContainer
      ]}
    >
      <Text style={[styles.pillText, { color }]}>{text}</Text>
    </Animated.View>
  );
};

export default function ShareCardScreen() {
  const router = useRouter();
  const { name, calories, protein, carbs, fat, imageUri } = useLocalSearchParams();
  const viewRef = useRef<View>(null);
  const [isSharing, setIsSharing] = useState(false);
  const clearImage = useScanStore((s) => s.clearImage);

  const handleShare = async () => {
    if (Platform.OS === 'web') {
      alert('Fitur share tersedia di aplikasi mobile');
      return;
    }
    
    setIsSharing(true);
    try {
      const { captureRef } = await import('react-native-view-shot');
      const uri = await captureRef(viewRef, {
        format: 'jpg',
        quality: 0.9,
      });
      const Sharing = await import('expo-sharing');
      await Sharing.shareAsync(uri);
    } catch (e) {
      console.error('Failed to share:', e);
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.canvasContainer}>
        <View ref={viewRef} collapsable={false} style={styles.card}>
          {imageUri ? (
            <Image source={{ uri: imageUri as string }} style={styles.bgImage} />
          ) : (
            <View style={[styles.bgImage, { backgroundColor: '#333' }]} />
          )}

          {/* Dark Overlay for better contrast */}
          <View style={styles.overlay} pointerEvents="none" />

          {/* Draggable Elements */}
          <DraggablePill text={`🍽️ ${name}`} color="#ffffff" initialX={20} initialY={100} />
          <DraggablePill text={`🔥 ${calories} kalori`} color={colors.primary} initialX={20} initialY={160} />
          <DraggablePill text={`💪 ${protein} gr protein`} color={colors.primary} initialX={20} initialY={220} />
          <DraggablePill text={`🍚 ${carbs} gr karbo`} color="#00daf3" initialX={20} initialY={280} />
          <DraggablePill text={`🥑 ${fat} gr lemak`} color="#ffaaf7" initialX={20} initialY={340} />

          {/* Fixed Watermark */}
          <View style={styles.watermarkWrapper} pointerEvents="none">
            <View style={styles.watermarkBox}>
              <Image
                source={require('../assets/wasis-logo.png')}
                style={styles.watermarkLogo}
                resizeMode="contain"
              />
              <View>
                <Text style={styles.watermarkTitle}>WASIS</Text>
                <Text style={styles.watermarkSub}>Strava for Food</Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      {/* Bottom Actions Bar */}
      <View style={styles.actionsBar}>
        <TouchableOpacity 
          onPress={() => {
            clearImage();
            router.replace('/(tabs)');
          }}
          disabled={isSharing}
          style={styles.backBtn}
        >
          <ArrowLeft color={colors.textPrimary} size={20} />
          <Text style={styles.backBtnText}>Kembali</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          onPress={handleShare}
          disabled={isSharing}
          style={styles.shareBtn}
        >
          {isSharing ? (
            <ActivityIndicator color={colors.onPrimary} size="small" />
          ) : (
            <Text style={styles.shareBtnText}>Simpan & Bagikan 🚀</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  canvasContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    backgroundColor: '#111',
    overflow: 'hidden',
  },
  bgImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.2)', // Standard dark gradient drop mapping for contrast
  },
  pillContainer: {
    position: 'absolute',
    backgroundColor: 'rgba(0,0,0,0.75)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  pillText: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  watermarkWrapper: {
    position: 'absolute',
    bottom: 30,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  watermarkBox: {
    backgroundColor: 'rgba(0,0,0,0.65)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  watermarkLogo: {
    width: 36,
    height: 36,
  },
  watermarkTitle: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 2,
    fontFamily: typography.headlines,
  },
  watermarkSub: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.3,
    marginTop: 1,
  },
  actionsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#131313',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
  },
  backBtnText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '600',
  },
  shareBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 999,
  },
  shareBtnText: {
    color: colors.onPrimary,
    fontSize: 15,
    fontWeight: '800',
  },
});
