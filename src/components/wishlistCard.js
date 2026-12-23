import { Animated, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useThemeStore } from '../state/theme';
import { fonts } from '../theme/typography';
import { Ionicons } from '@expo/vector-icons';
import { useRef } from 'react';
export default function WishlistCard({ product, onRemove, removing }) {
  const colors = useThemeStore((state) => state.colors);
  const shakeX = useRef(new Animated.Value(0)).current;
  const image = product?.images?.[0]?.url || product?.image || '';
  const brand = product?.brand || product?.vendor?.name || '';

  const handleRemove = () => {
    if (removing) return;

    Animated.sequence([
      Animated.timing(shakeX, { toValue: 8, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeX, { toValue: -8, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeX, { toValue: 6, duration: 40, useNativeDriver: true }),
      Animated.timing(shakeX, { toValue: -6, duration: 40, useNativeDriver: true }),
      Animated.timing(shakeX, { toValue: 0, duration: 40, useNativeDriver: true }),
    ]).start(({ finished }) => {
      if (finished) onRemove?.();
    });
  };

  return (
    <Pressable
      style={[styles.row, { borderBottomColor: colors.borderSoft }]}
      onPress={() => router.push({ pathname: '/productDetails', params: { productId: product._id } })}
    >
      {image ? (
        <Image source={{ uri: image }} style={[styles.image, { backgroundColor: colors.bgMuted }]} />
      ) : (
        <View style={[styles.image, { backgroundColor: colors.bgMuted }]} />
      )}
      <View style={styles.details}>
        {!!brand && <Text numberOfLines={1} style={[styles.brand, { color: colors.textMuted }]}>{brand}</Text>}
        <Text numberOfLines={1} style={[styles.name, { color: colors.text }]}>{product?.name || 'Product'}</Text>
      </View>
      <Pressable onPress={handleRemove} hitSlop={8} disabled={removing}>
        <Animated.View style={{ transform: [{ translateX: shakeX }] }}>
          <Ionicons name="trash" size={24} color={colors.error} />
        </Animated.View>
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1 },
  image: { width: 60, height: 60 },
  details: { flex: 1, marginHorizontal: 12 },
  brand: { fontFamily: fonts.medium, fontSize: 11, letterSpacing: 0.6, textTransform: 'uppercase', marginBottom: 2 },
  name: { fontFamily: fonts.semiBold, fontSize: 13, letterSpacing: 0.3, textTransform: 'uppercase' },
});
