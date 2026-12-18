import { useMemo, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '../state/theme';
import { fonts } from '../theme/typography';
import { router } from 'expo-router';


function formatPrice(value) {
  if (value == null || Number.isNaN(Number(value))) return '';
  return `₹${Number(value).toLocaleString('en-IN')}`;
}

function Stars({ rating, color }) {
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;

  return (
    <View style={starStyles.row}>
      {Array.from({ length: 5 }, (_, index) => {
        let name = 'star-outline';
        if (index < full) name = 'star';
        else if (index === full && half) name = 'star-half';
        return <Ionicons key={index} name={name} size={12} color={color} />;
      })}
    </View>
  );
}

const starStyles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 1 },
});

export default function ProductCard({ product, width = 168 }) {
  const colors = useThemeStore((s) => s.colors);
  const styles = useMemo(() => createStyles(colors, width), [colors, width]);
  const [saved, setSaved] = useState(false);
  const price = formatPrice(product.price);
  const rating = Number(product.rating) || 0;
  const reviewCount = Number(product.reviewCount) || 0;

  const handleProductPress = () => {
    router.push({
      pathname: '/productDetails',
      params: { productId: product._id },
    });
  };

  return (
    <Pressable style={styles.card} onPress={handleProductPress}>
      <View style={styles.imageWrap}>
        {product.image ? (
          <Image source={{ uri: product.image }} style={styles.image} resizeMode="cover" />
        ) : (
          <View style={styles.imageFallback}>
            <Ionicons name="image-outline" size={28} color={colors.textMuted} />
          </View>
        )}
        {!!product.badge && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{product.badge}</Text>
          </View>
        )}
        <Pressable
          style={styles.heart}
          hitSlop={8}
          onPress={() => setSaved((current) => !current)}
          accessibilityLabel={saved ? 'Remove from saved' : 'Save product'}
        >
          <Ionicons name={saved ? 'heart' : 'heart-outline'} size={16} color={saved ? colors.error : colors.text} />
        </Pressable>
      </View>

      <Text style={styles.brand} numberOfLines={1}>{product.brand || ' '}</Text>
      <Text style={styles.name} numberOfLines={1}>{product.name}</Text>
      {!!price && <Text style={styles.price}>{price}</Text>}
      <View style={styles.ratingRow}>
        <Stars rating={rating} color={colors.text} />
        <Text style={styles.reviewCount}>({reviewCount})</Text>
      </View>
    </Pressable>
  );
}

function createStyles(colors, width) {
  const imageHeight = Math.round(width * 1.12);

  return StyleSheet.create({
    card: { width },
    imageWrap: { width, height: imageHeight, backgroundColor: colors.bgMuted, marginBottom: 10 },
    image: { width: '100%', height: '100%' },
    imageFallback: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    badge: { position: 'absolute', top: 8, left: 8, backgroundColor: colors.primary, paddingHorizontal: 7, paddingVertical: 4 },
    badgeText: { fontFamily: fonts.bold, fontSize: 9, letterSpacing: 0.6, color: colors.primaryText },
    heart: {
      position: 'absolute',
      top: 8,
      right: 8,
      width: 28,
      height: 28,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.borderSoft,
    },
    brand: { fontFamily: fonts.medium, fontSize: 11, letterSpacing: 0.6, textTransform: 'uppercase', color: colors.textMuted },
    name: { marginTop: 2, fontFamily: fonts.semiBold, fontSize: 13, letterSpacing: 0.4, textTransform: 'uppercase', color: colors.text },
    price: { marginTop: 4, fontFamily: fonts.bold, fontSize: 14, color: colors.text },
    ratingRow: { marginTop: 6, flexDirection: 'row', alignItems: 'center', gap: 6 },
    reviewCount: { fontFamily: fonts.regular, fontSize: 11, color: colors.textMuted },
  });
}
