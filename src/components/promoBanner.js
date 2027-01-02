import { useMemo } from 'react';
import { Image, Pressable, StyleSheet, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { useThemeStore } from '../state/theme';

const BANNER = require('../../assets/images/Shopzo_ Explore Every Category.png');

export default function PromoBanner() {
  const colors = useThemeStore((s) => s.colors);
  const { width } = useWindowDimensions();
  const styles = useMemo(() => createStyles(colors, width), [colors, width]);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Explore every category"
      onPress={() => router.push('/category')}
      style={styles.wrap}
    >
      <Image
        source={BANNER}
        resizeMode="cover"
        accessibilityLabel="Explore every category. Fashion, tech, home and more"
        style={styles.image}
      />
    </Pressable>
  );
}

function createStyles(colors, width) {
  const inset = 12;
  const imageWidth = Math.round(width) - inset * 2;
  const imageHeight = Math.round(imageWidth * 0.56);

  return StyleSheet.create({
    wrap: {
      marginHorizontal: inset,
      marginTop: 16,
      marginBottom: 8,
      backgroundColor: colors.bg,
    },
    image: {
      width: imageWidth,
      height: imageHeight,
    },
  });
}
