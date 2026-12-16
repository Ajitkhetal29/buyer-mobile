import { useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { getSubcategories } from '../../api/category';
import getFeatureProducts, { getProducts } from '../../api/product';
import ProductCard from '../../components/productCard';
import ScreenHeading from '../../components/screenHeading';
import { useThemeStore } from '../../state/theme';
import { fonts } from '../../theme/typography';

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

  useEffect(() => {
    let active = true;
    setLoading(true);
    const request = source === 'featured'
      ? getFeatureProducts(20)
      : getProducts({ categoryId, subcategoryId, limit: 20 });

    request
      .then((data) => {
        if (active) setProducts(data.success ? data.products || [] : []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [source, categoryId, subcategoryId]);

  return (
    <View style={styles.screen}>
      <ScreenHeading title={title} />
      {showFilters && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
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
      {loading ? (
        <View style={styles.skeletonGrid}>
          {Array.from({ length: 4 }, (_, index) => (
            <View key={index} style={[styles.skeleton, { width: cardWidth }]} />
          ))}
        </View>
      ) : products.length === 0 ? (
        <Text style={styles.empty}>No products yet</Text>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => String(item._id)}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => <ProductCard product={item} width={cardWidth} />}
        />
      )}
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
    screen: { flex: 1, backgroundColor: colors.bg },
    filters: { paddingHorizontal: 16, paddingBottom: 14, gap: 8 },
    chip: { minHeight: 34, justifyContent: 'center', paddingHorizontal: 12, borderWidth: 1, borderColor: colors.borderMuted, backgroundColor: colors.surface },
    chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
    chipText: { fontFamily: fonts.medium, fontSize: 12, letterSpacing: 0.4, color: colors.text },
    chipTextActive: { color: colors.primaryText },
    list: { paddingHorizontal: 16, paddingBottom: 24, gap: 18 },
    row: { gap: GAP },
    skeletonGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP, paddingHorizontal: 16 },
    skeleton: { height: 210, backgroundColor: colors.bgMuted },
    empty: { paddingHorizontal: 16, fontFamily: fonts.regular, fontSize: 14, color: colors.textMuted },
  });
}
