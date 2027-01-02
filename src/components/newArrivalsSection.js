import { useEffect, useMemo, useState } from 'react';
import { View, Text, FlatList, Pressable, Image, useWindowDimensions, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getNewArrivalProducts } from '@/api/product';
import { useThemeStore } from '../state/theme';
import { fonts } from '../theme/typography';

function formatPrice(value) {
  if (value == null || Number.isNaN(Number(value))) return '';
  return `₹${Number(value).toLocaleString('en-IN')}`;
}

export default function NewArrivalsSection({ refreshKey, onRefreshComplete }) {
  const colors = useThemeStore((s) => s.colors);
  const mode = useThemeStore((s) => s.mode);
  const styles = useMemo(() => createStyles(colors, mode), [colors, mode]);
  const { width } = useWindowDimensions();
  const cardWidth = Math.round(width * 0.72);
  const cardHeight = Math.round(cardWidth * 1.28);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    getNewArrivalProducts()
      .then((data) => {
        if (!active) return;
        setProducts(data.success ? data.products || [] : []);
      })
      .finally(() => {
        if (active) setLoading(false);
        if (active && refreshKey > 0) onRefreshComplete?.();
      });

    return () => {
      active = false;
    };
  }, [refreshKey, onRefreshComplete]);

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <Text style={styles.title}>New arrivals</Text>
        <Pressable
          hitSlop={8}
          onPress={() => router.push({ pathname: '/products', params: { source: 'arrivals', title: 'New arrivals' } })}
        >
          <Text style={styles.seeAll}>See all</Text>
        </Pressable>
      </View>

      {loading ? (
        <View style={[styles.placeholder, { width: cardWidth, height: cardHeight }]} />
      ) : products.length === 0 ? (
        <Text style={styles.empty}>No new arrivals yet</Text>
      ) : (
        <FlatList
          horizontal
          data={products}
          keyExtractor={(item) => String(item._id)}
          showsHorizontalScrollIndicator={false}
          nestedScrollEnabled
          snapToInterval={cardWidth + 12}
          decelerationRate="fast"
          contentContainerStyle={styles.list}
          ItemSeparatorComponent={() => <View style={styles.gap} />}
          renderItem={({ item }) => (
            <Pressable
              style={[styles.card, { width: cardWidth, height: cardHeight }]}
              onPress={() => router.push({ pathname: '/productDetails', params: { productId: item._id } })}
            >
              {item.image ? (
                <Image source={{ uri: item.image }} style={styles.image} resizeMode="cover" />
              ) : (
                <View style={styles.fallback}>
                  <Ionicons name="image-outline" size={32} color={colors.textMuted} />
                </View>
              )}
              <View style={styles.badge}>
                <Text style={styles.badgeText}>NEW</Text>
              </View>
              <View style={styles.meta}>
                <Text style={styles.brand} numberOfLines={1}>{item.brand || 'Shopzo'}</Text>
                <Text style={styles.name} numberOfLines={2}>{item.name}</Text>
                {!!formatPrice(item.price) && <Text style={styles.price}>{formatPrice(item.price)}</Text>}
              </View>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

function createStyles(colors, mode) {
  const isDark = mode === 'dark';
  const overlayBg = isDark ? 'rgba(0,0,0,0.62)' : 'rgba(255,255,255,0.88)';
  const overlayText = isDark ? '#FFFFFF' : '#111111';
  const overlayMuted = isDark ? '#CFCFCF' : '#6B6B6B';

  return StyleSheet.create({
    section: {
      paddingTop: 22,
      paddingBottom: 8,
      backgroundColor: colors.bg,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      marginBottom: 14,
    },
    title: {
      fontFamily: fonts.bold,
      fontSize: 18,
      letterSpacing: 1.4,
      textTransform: 'uppercase',
      color: colors.text,
    },
    seeAll: {
      fontFamily: fonts.medium,
      fontSize: 12,
      letterSpacing: 1.1,
      textTransform: 'uppercase',
      color: colors.textMuted,
    },
    list: {
      paddingHorizontal: 16,
    },
    gap: {
      width: 12,
    },
    card: {
      backgroundColor: colors.bgMuted,
      overflow: 'hidden',
    },
    image: {
      width: '100%',
      height: '100%',
    },
    fallback: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.bgMuted,
    },
    badge: {
      position: 'absolute',
      top: 12,
      left: 12,
      backgroundColor: colors.primary,
      paddingHorizontal: 8,
      paddingVertical: 4,
    },
    badgeText: {
      fontFamily: fonts.bold,
      fontSize: 10,
      letterSpacing: 1,
      color: colors.primaryText,
    },
    meta: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      paddingHorizontal: 14,
      paddingVertical: 14,
      backgroundColor: overlayBg,
    },
    brand: {
      fontFamily: fonts.medium,
      fontSize: 11,
      letterSpacing: 0.8,
      textTransform: 'uppercase',
      color: overlayMuted,
    },
    name: {
      marginTop: 4,
      fontFamily: fonts.bold,
      fontSize: 16,
      letterSpacing: 0.4,
      textTransform: 'uppercase',
      color: overlayText,
    },
    price: {
      marginTop: 6,
      fontFamily: fonts.bold,
      fontSize: 15,
      color: overlayText,
    },
    placeholder: {
      marginLeft: 16,
      backgroundColor: colors.bgMuted,
    },
    empty: {
      paddingHorizontal: 16,
      fontFamily: fonts.regular,
      fontSize: 14,
      color: colors.textMuted,
    },
  });
}
