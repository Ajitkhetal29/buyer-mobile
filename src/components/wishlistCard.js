import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useThemeStore } from '../state/theme';
import { fonts } from '../theme/typography';

export default function WishlistCard({ product, onRemove, removing }) {
  const colors = useThemeStore((state) => state.colors);
  const image = product?.images?.[0]?.url || product?.image || '';
  const brand = product?.brand || product?.vendor?.name || '';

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
      <Pressable onPress={onRemove} hitSlop={8} disabled={removing}>
        <Text style={[styles.remove, { color: colors.error }]}>{removing ? '...' : 'Remove'}</Text>
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1 },
  image: { width: 48, height: 48 },
  details: { flex: 1, marginHorizontal: 12 },
  brand: { fontFamily: fonts.medium, fontSize: 11, letterSpacing: 0.6, textTransform: 'uppercase', marginBottom: 2 },
  name: { fontFamily: fonts.semiBold, fontSize: 13, letterSpacing: 0.3, textTransform: 'uppercase' },
  remove: { fontFamily: fonts.medium, fontSize: 12, letterSpacing: 0.4, textTransform: 'uppercase' },
});
