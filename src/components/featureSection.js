import { useEffect, useMemo, useState } from 'react';
import { View, Text, FlatList, Pressable, useWindowDimensions, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import  {getFeatureProducts}  from '@/api/product';
import ProductCard from './productCard';
import { useThemeStore } from '../state/theme';
import { fonts } from '../theme/typography';

export default function FeatureSection({ refreshKey, onRefreshComplete }) {
  const colors = useThemeStore((s) => s.colors);
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { width } = useWindowDimensions();
  const cardWidth = Math.round((width - 16 * 2 - 14) / 2.15);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    getFeatureProducts()
      .then((data) => {
        if (!active) return;
        setProducts(data.success ? data.products || [] : []);
        // console.log(data.products);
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
        <Text style={styles.title}>Featured</Text>
        <Pressable hitSlop={8} onPress={() => router.push({ pathname: '/products', params: { source: 'featured' } })}>
          <Text style={styles.seeAll}>See all</Text>
        </Pressable>
      </View>

      {loading ? (
        <View style={styles.skeletonRow}>
          <View style={[styles.skeleton, { width: cardWidth }]} />
          <View style={[styles.skeleton, { width: cardWidth }]} />
        </View>
      ) : products.length === 0 ? (
        <Text style={styles.empty}>No featured products yet</Text>
      ) : (
        <FlatList
          horizontal
          data={products}
          keyExtractor={(item) => String(item._id)}
          showsHorizontalScrollIndicator={false}
          nestedScrollEnabled
          contentContainerStyle={styles.list}
          ItemSeparatorComponent={() => <View style={styles.gap} />}
          renderItem={({ item }) => (
            <ProductCard product={item} width={cardWidth} />
          )}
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
      width: 14,
    },
    skeletonRow: {
      flexDirection: 'row',
      gap: 14,
      paddingHorizontal: 16,
    },
    skeleton: {
      height: 210,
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
