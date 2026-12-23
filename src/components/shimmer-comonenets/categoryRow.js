import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { useThemeStore } from '@/state/theme';

const WIDTHS = [96, 120, 72, 88];

export default function CategoryRowShimmer() {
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
    <View style={styles.row}>
      {WIDTHS.map((width) => (
        <Animated.View key={width} style={[styles.chip, block, { width }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8, paddingHorizontal: 16 },
  chip: { height: 36, borderRadius: 4 },
});
