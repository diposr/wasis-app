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

<<<<<<< HEAD
const DraggablePill = ({ text, color, initialX, initialY }: any) => {
=======
const DraggableName = ({ text, initialX, initialY }: { text: string; initialX: number; initialY: number }) => {
>>>>>>> 872a0cc (Polish share card screen with richer draggable components)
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
<<<<<<< HEAD
      style={[
        pan.getLayout(),
        styles.pillContainer
      ]}
    >
      <Text style={[styles.pillText, { color }]}>{text}</Text>
=======
      style={[pan.getLayout(), { position: 'absolute' }]}
    >
      <Text style={styles.draggableName}>{text}</Text>
    </Animated.View>
  );
};

const DraggablePill = ({
  text,
  color,
  initialX,
  initialY,
  size = 'md',
  radius = 999,
  variant = 'glass',
}: {
  text: string;
  color: string;
  initialX: number;
  initialY: number;
  size?: 'sm' | 'md' | 'lg';
  radius?: number;
  variant?: 'glass' | 'solid' | 'outline';
}) => {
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

  const sizeStyles = {
    sm: { fontSize: 13, paddingVertical: 7, paddingHorizontal: 12 },
    md: { fontSize: 16, paddingVertical: 10, paddingHorizontal: 16 },
    lg: { fontSize: 20, paddingVertical: 14, paddingHorizontal: 20 },
  }[size];

  const variantStyles = {
    solid: { backgroundColor: color, borderWidth: 0, borderColor: 'transparent', textColor: '#000000' },
    outline: { backgroundColor: 'transparent', borderWidth: 2, borderColor: color, textColor: color },
    glass: { backgroundColor: 'rgba(0,0,0,0.72)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', textColor: color },
  }[variant];

  return (
    <Animated.View
      {...panResponder.panHandlers}
      style={[
        pan.getLayout(),
        {
          position: 'absolute',
          backgroundColor: variantStyles.backgroundColor,
          paddingHorizontal: sizeStyles.paddingHorizontal,
          paddingVertical: sizeStyles.paddingVertical,
          borderRadius: radius,
          borderWidth: variantStyles.borderWidth,
          borderColor: variantStyles.borderColor,
        },
      ]}
    >
      <Text style={[styles.pillText, { color: variantStyles.textColor, fontSize: sizeStyles.fontSize }]}>{text}</Text>
>>>>>>> 872a0cc (Polish share card screen with richer draggable components)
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
<<<<<<< HEAD
          <DraggablePill text={`🍽️ ${name}`} color="#ffffff" initialX={20} initialY={100} />
          <DraggablePill text={`🔥 ${calories} kalori`} color={colors.primary} initialX={20} initialY={160} />
          <DraggablePill text={`💪 ${protein} gr protein`} color={colors.primary} initialX={20} initialY={220} />
          <DraggablePill text={`🍚 ${carbs} gr karbo`} color="#00daf3" initialX={20} initialY={280} />
          <DraggablePill text={`🥑 ${fat} gr lemak`} color="#ffaaf7" initialX={20} initialY={340} />
=======
          <DraggableName text={name as string} initialX={20} initialY={80} />
          <DraggablePill text={`🔥 ${calories} kalori`} color={colors.primary} initialX={20} initialY={200} variant="solid" size="md" radius={999} />
          <DraggablePill text={`💪 ${protein} gr protein`} color={colors.primary} initialX={20} initialY={260} variant="outline" size="md" radius={16} />
          <DraggablePill text={`🍚 ${carbs} gr karbo`} color="#00daf3" initialX={20} initialY={320} variant="glass" size="md" radius={999} />
          <DraggablePill text={`🥑 ${fat} gr lemak`} color="#ffaaf7" initialX={20} initialY={380} variant="outline" size="sm" radius={12} />
>>>>>>> 872a0cc (Polish share card screen with richer draggable components)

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
<<<<<<< HEAD
  pillContainer: {
    position: 'absolute',
    backgroundColor: 'rgba(0,0,0,0.75)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
=======
  draggableName: {
    fontSize: 32,
    fontWeight: '900',
    color: '#ffffff',
    letterSpacing: -1,
    lineHeight: 36,
    maxWidth: 280,
    textShadowColor: 'rgba(0,0,0,0.6)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
>>>>>>> 872a0cc (Polish share card screen with richer draggable components)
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
<<<<<<< HEAD
    paddingVertical: 16,
=======
    paddingVertical: 12,
>>>>>>> 872a0cc (Polish share card screen with richer draggable components)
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
<<<<<<< HEAD
    color: '#ffffff',
=======
    color: 'rgba(255,255,255,0.75)',
>>>>>>> 872a0cc (Polish share card screen with richer draggable components)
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
