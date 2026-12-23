import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { useThemeStore } from '@/state/theme';

export default function WishlistShimmer() {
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

  const blockColor = colors.bgMuted || colors.borderSoft;
  const blockStyle = { backgroundColor: blockColor, opacity };

  return (
    <View style={[styles.row, { borderBottomColor: colors.borderSoft }]}>
      <Animated.View style={[styles.image, blockStyle]} />
      <View style={styles.details}>
        <Animated.View style={[styles.brand, blockStyle]} />
        <Animated.View style={[styles.name, blockStyle]} />
      </View>
      <Animated.View style={[styles.trash, blockStyle]} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1 },
  image: { width: 60, height: 60, borderRadius: 4 },
  details: { flex: 1, marginHorizontal: 12 },
  brand: { width: '42%', height: 9, borderRadius: 4, marginBottom: 8 },
  name: { width: '78%', height: 12, borderRadius: 4 },
  trash: { width: 22, height: 22, borderRadius: 4 },
});
