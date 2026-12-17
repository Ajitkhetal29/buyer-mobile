import { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, Image, Pressable, RefreshControl, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { getSubcategories } from '../../api/category';
import getFeatureProducts, { getProducts } from '../../api/product';
import ProductCard from '../../components/productCard';
import ScreenHeading from '../../components/screenHeading';
import { useThemeStore } from '../../state/theme';
import { fonts } from '../../theme/typography';
import { router } from 'expo-router';
const GAP = 14;

function one(value) {
  return Array.isArray(value) ? value[0] : value || '';
}

export default function Products() {
  const params = useLocalSearchParams();
  const source = one(params.source);
  const categoryId = one(params.categoryId);
  const initialSubcategoryId = one(params.subcategoryId);
  const title = one(params.title) || (source === 'featured' ? 'Featured' : 'Products');
  const showFilters = source !== 'featured';

  const colors = useThemeStore((s) => s.colors);
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { width } = useWindowDimensions();
  const cardWidth = Math.floor((width - 32 - GAP) / 2);

  const [subcategoryId, setSubcategoryId] = useState(initialSubcategoryId);
  const [subcategories, setSubcategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const handleProductPress = (productId) => {
    router.push({
      pathname: '/productDetails',
      params: { productId },
    });
  };

  
  useEffect(() => {
    setSubcategoryId(initialSubcategoryId);
  }, [initialSubcategoryId]);

  useEffect(() => {
    if (!showFilters || !categoryId) return undefined;
    let active = true;
    getSubcategories(categoryId).then((data) => {
      if (active) setSubcategories(data.success ? data.subcategories || [] : []);
    });
    return () => {
      active = false;
    };
  }, [showFilters, categoryId]);

  const loadProducts = useCallback(async () => {
    const data = source === 'featured'
      ? getFeatureProducts(20)
      : getProducts({ categoryId, subcategoryId, limit: 20 });
    const result = await data;
    return result.success ? result.products || [] : [];
  }, [source, categoryId, subcategoryId]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    loadProducts()
      .then((items) => {
        if (active) setProducts(items);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [loadProducts]);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      setProducts(await loadProducts());
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <View style={styles.screen}>
      <FlatList
        data={loading ? [] : products}
        keyExtractor={(item) => String(item._id)}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListHeaderComponent={(
          <View>
            <ScreenHeading title={title} />
            {showFilters && (
              <ScrollView
                horizontal
                style={styles.filterScroll}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.filters}
              >
                <FilterChip label="All" active={!subcategoryId} onPress={() => setSubcategoryId('')} styles={styles} />
                {subcategories.map((item) => (
                  <FilterChip
                    key={String(item._id)}
                    label={item.name}
                    active={String(item._id) === String(subcategoryId)}
                    onPress={() => setSubcategoryId(String(item._id))}
                    styles={styles}
                  />
                ))}
              </ScrollView>
            )}
          </View>
        )}
        ListEmptyComponent={loading ? (
          <View style={styles.skeletonGrid}>
            {Array.from({ length: 4 }, (_, index) => (
              <View key={index} style={[styles.skeleton, { width: cardWidth }]} />
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            {/* img to show atcenter and above text */}
            <Image source={require('../../../assets/images/Search engines-amico.png')} style={styles.emptyImage} />
            <Text style={styles.empty}>No matching products found</Text>
          </View>
        )}
        renderItem={({ item }) => <ProductCard product={item} width={cardWidth} onPress={() => handleProductPress(item._id)} />}
      />
    </View>
  );
}

function FilterChip({ label, active, onPress, styles }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, active && styles.chipActive]}>
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </Pressable>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    screen: { flexGrow: 1, backgroundColor: colors.bg },
    filterScroll: { flexGrow: 0, flexShrink: 0, height: 48 },
    filters: { alignItems: 'center', paddingHorizontal: 16, paddingBottom: 14, gap: 8 },
    chip: { height: 34, justifyContent: 'center', paddingHorizontal: 12, borderWidth: 1, borderColor: colors.borderMuted, backgroundColor: colors.surface, borderRadius: 17 },
    chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
    chipText: { fontFamily: fonts.medium, fontSize: 12, letterSpacing: 0.4, color: colors.text },
    chipTextActive: { color: colors.primaryText },
    list: { flexGrow: 1, paddingHorizontal: 16, paddingBottom: 24, gap: 18 },
    row: { gap: GAP },
    skeletonGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP, paddingHorizontal: 16 },
    skeleton: { height: 210, backgroundColor: colors.bgMuted },
    emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 16 },
    empty: { fontFamily: fonts.regular, fontSize: 14, color: colors.textMuted, textAlign: 'center' },
    emptyImage: { width: 120, height: 120, marginBottom: 16, resizeMode: 'contain' },
  });
}
