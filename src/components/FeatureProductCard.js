import { useMemo, useState } from 'react';
import { View, Text, Image, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '../state/theme';
import { fonts } from '../theme/typography';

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
  row: {
    flexDirection: 'row',
    gap: 1,
  },
});

export default function FeatureProductCard({ productDetail, width = 168 }) {
  const colors = useThemeStore((s) => s.colors);
  const styles = useMemo(() => createStyles(colors, width), [colors, width]);
  const [saved, setSaved] = useState(false);


  const price = formatPrice(productDetail.price);
  const rating = Number(productDetail.rating) || 0;
  const reviewCount = Number(productDetail.reviewCount) || 0;

  return (
    <View style={styles.card}>
      <View style={styles.imageWrap}>
        {productDetail.image ? (
          <Image source={{ uri: productDetail.image }} style={styles.image} resizeMode="cover" />
        ) : (
          <View style={styles.imageFallback}>
            <Ionicons name="image-outline" size={28} color={colors.textMuted} />
          </View>
        )}

        {!!productDetail.badge && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{productDetail.badge}</Text>
          </View>
        )}
        

        <Pressable
          style={styles.heart}
          hitSlop={8}
          onPress={() => setSaved((current) => !current)}
          accessibilityLabel={saved ? 'Remove from saved' : 'Save product'}
        >
          <Ionicons
            name={saved ? 'heart' : 'heart-outline'}
            size={16}
            color={saved ? colors.error : colors.text}
          />
        </Pressable>
      </View>

      <Text style={styles.name} numberOfLines={1}>
        {productDetail.name}
      </Text>

      {!!price && <Text style={styles.price}>{price}</Text>}

      <View style={styles.ratingRow}>
        <Stars rating={rating} color={colors.text} />
        <Text style={styles.reviewCount}>({reviewCount})</Text>
      </View>
    </View>
  );
}

function createStyles(colors, width) {
  const imageHeight = Math.round(width * 1.12);

  return StyleSheet.create({
    card: {
      width,
    },
    imageWrap: {
      width,
      height: imageHeight,
      backgroundColor: colors.bgMuted,
      marginBottom: 10,
    },
    image: {
      width: '100%',
      height: '100%',
    },
    imageFallback: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    badge: {
      position: 'absolute',
      top: 8,
      left: 8,
      backgroundColor: colors.primary,
      paddingHorizontal: 7,
      paddingVertical: 4,
    },
    badgeText: {
      fontFamily: fonts.bold,
      fontSize: 9,
      letterSpacing: 0.6,
      color: colors.primaryText,
    },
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
    name: {
      fontFamily: fonts.semiBold,
      fontSize: 13,
      letterSpacing: 0.4,
      textTransform: 'uppercase',
      color: colors.text,
    },
    price: {
      marginTop: 4,
      fontFamily: fonts.bold,
      fontSize: 14,
      color: colors.text,
    },
    ratingRow: {
      marginTop: 6,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    reviewCount: {
      fontFamily: fonts.regular,
      fontSize: 11,
      color: colors.textMuted,
    },
  });
}
