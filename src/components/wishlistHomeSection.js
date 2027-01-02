import { useEffect, useMemo, useState } from 'react';
import { View, Text, FlatList, Pressable, Image, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getWishlist } from '@/api/wishlist';
import { useThemeStore } from '../state/theme';
import { fonts } from '../theme/typography';

const PREVIEW_COUNT = 4;
const CARD_SIZE = 118;

export default function WishlistHomeSection({ refreshKey, onRefreshComplete }) {
  const colors = useThemeStore((s) => s.colors);
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    getWishlist()
      .then((data) => {
        if (!active) return;
        const list = data.success
          ? (data.items || []).filter((item) => item.product && typeof item.product === 'object')
          : [];
        setItems(list);
      })
      .finally(() => {
        if (active) setLoading(false);
        if (active && refreshKey > 0) onRefreshComplete?.();
      });

    return () => {
      active = false;
    };
  }, [refreshKey, onRefreshComplete]);

  const preview = items.slice(0, PREVIEW_COUNT);
  const extraCount = Math.max(0, items.length - PREVIEW_COUNT);
  const rowData = [
    ...preview.map((item) => ({ type: 'product', item })),
    { type: 'more', extraCount },
  ];

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <Text style={styles.title}>Wishlist</Text>
        <Pressable hitSlop={8} onPress={() => router.push('/wishlist')}>
          <Text style={styles.seeAll}>See all</Text>
        </Pressable>
      </View>

      {loading ? (
        <View style={styles.placeholder} />
      ) : items.length === 0 ? (
        <Text style={styles.empty}>No saved products yet</Text>
      ) : (
        <FlatList
          horizontal
          data={rowData}
          keyExtractor={(entry, index) =>
            entry.type === 'more' ? 'more' : String(entry.item.product._id || index)
          }
          showsHorizontalScrollIndicator={false}
          nestedScrollEnabled
          contentContainerStyle={styles.list}
          ItemSeparatorComponent={() => <View style={styles.gap} />}
          renderItem={({ item: entry }) => {
            if (entry.type === 'more') {
              return (
                <Pressable style={styles.moreCard} onPress={() => router.push('/wishlist')}>
                  <Ionicons name="heart-outline" size={26} color={colors.text} />
                  <Text style={styles.moreTitle}>
                    {entry.extraCount > 0 ? `+${entry.extraCount} more` : 'View all'}
                  </Text>
                  <Text style={styles.moreSub}>Wishlist</Text>
                </Pressable>
              );
            }

            const product = entry.item.product;
            const image = product?.images?.[0]?.url || product?.image || '';

            return (
              <Pressable
                style={styles.card}
                onPress={() =>
                  router.push({ pathname: '/productDetails', params: { productId: product._id } })
                }
              >
                <View style={styles.imageWrap}>
                  {image ? (
                    <Image source={{ uri: image }} style={styles.image} resizeMode="cover" />
                  ) : (
                    <View style={styles.fallback}>
                      <Ionicons name="image-outline" size={22} color={colors.textMuted} />
                    </View>
                  )}
                  <View style={styles.heart}>
                    <Ionicons name="heart" size={12} color={colors.error} />
                  </View>
                </View>
                <Text style={styles.name} numberOfLines={2}>{product?.name || 'Product'}</Text>
              </Pressable>
            );
          }}
        />
      )}
    </View>
  );
}

function createStyles(colors) {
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
      width: 10,
    },
    card: {
      width: CARD_SIZE,
    },
    imageWrap: {
      width: CARD_SIZE,
      height: CARD_SIZE,
      backgroundColor: colors.bgMuted,
    },
    image: {
      width: '100%',
      height: '100%',
    },
    fallback: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    heart: {
      position: 'absolute',
      top: 8,
      right: 8,
      width: 22,
      height: 22,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.surface,
    },
    name: {
      marginTop: 8,
      fontFamily: fonts.medium,
      fontSize: 11,
      letterSpacing: 0.4,
      textTransform: 'uppercase',
      color: colors.text,
    },
    moreCard: {
      width: CARD_SIZE,
      height: CARD_SIZE,
      borderWidth: 1,
      borderColor: colors.borderMuted,
      backgroundColor: colors.surface,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      paddingHorizontal: 8,
    },
    moreTitle: {
      fontFamily: fonts.bold,
      fontSize: 12,
      letterSpacing: 0.6,
      textTransform: 'uppercase',
      color: colors.text,
      textAlign: 'center',
    },
    moreSub: {
      fontFamily: fonts.medium,
      fontSize: 10,
      letterSpacing: 0.8,
      textTransform: 'uppercase',
      color: colors.textMuted,
    },
    placeholder: {
      marginLeft: 16,
      width: CARD_SIZE,
      height: CARD_SIZE,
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
