import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useThemeStore } from '@/state/theme';

export default function ProductDetailsShimmer() {
  const { height } = useWindowDimensions();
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

  return (
    <View>
      <Animated.View style={[block, { width: '100%', height: Math.round(height * 0.38) }]} />
      <View style={styles.body}>
        <Animated.View style={[styles.brand, block]} />
        <Animated.View style={[styles.name, block]} />
        <Animated.View style={[styles.nameShort, block]} />
        <Animated.View style={[styles.rating, block]} />
        <Animated.View style={[styles.price, block]} />
        <Animated.View style={[styles.label, block]} />
        <View style={styles.chips}>
          <Animated.View style={[styles.chip, block]} />
          <Animated.View style={[styles.chip, block]} />
          <Animated.View style={[styles.chip, block]} />
        </View>
        <Animated.View style={[styles.label, block]} />
        <Animated.View style={[styles.line, block]} />
        <Animated.View style={[styles.line, block]} />
        <Animated.View style={[styles.lineShort, block]} />
        <Animated.View style={[styles.button, block]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: 16, paddingTop: 18 },
  brand: { width: '28%', height: 12, borderRadius: 4, marginBottom: 8 },
  name: { width: '88%', height: 22, borderRadius: 4 },
  nameShort: { width: '64%', height: 22, borderRadius: 4, marginTop: 8 },
  rating: { width: '36%', height: 12, borderRadius: 4, marginTop: 10 },
  price: { width: '24%', height: 22, borderRadius: 4, marginTop: 12 },
  label: { width: '22%', height: 13, borderRadius: 4, marginTop: 20, marginBottom: 10 },
  chips: { flexDirection: 'row', gap: 8 },
  chip: { width: 72, height: 36, borderRadius: 4 },
  line: { width: '100%', height: 14, borderRadius: 4, marginTop: 7 },
  lineShort: { width: '70%', height: 14, borderRadius: 4, marginTop: 7 },
  button: { width: '100%', height: 50, borderRadius: 4, marginTop: 24 },
});
