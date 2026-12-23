import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { useThemeStore } from '@/state/theme';

export default function ProductCardShimmer({ width = 168 }) {
  const colors = useThemeStore((state) => state.colors);
  const opacity = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.9, duration: 650, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.45, duration: 650, useNativeDriver: true }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  const block = { backgroundColor: colors.bgMuted || colors.borderSoft, opacity };
  const imageHeight = Math.round(width * 1.12);

  return (
    <View style={{ width }}>
      <Animated.View style={[styles.image, block, { width, height: imageHeight }]} />
      <Animated.View style={[styles.brand, block]} />
      <Animated.View style={[styles.name, block]} />
      <Animated.View style={[styles.price, block]} />
      <Animated.View style={[styles.rating, block]} />
    </View>
  );
}

const styles = StyleSheet.create({
  image: { marginBottom: 10 },
  brand: { width: '46%', height: 11, borderRadius: 4 },
  name: { width: '82%', height: 13, borderRadius: 4, marginTop: 6 },
  price: { width: '38%', height: 14, borderRadius: 4, marginTop: 8 },
  rating: { width: '52%', height: 11, borderRadius: 4, marginTop: 10 },
});
