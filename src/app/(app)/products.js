import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  Modal,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { getSubcategories } from "../../api/category";
import { getFeatureProducts, getNewArrivalProducts, getProducts } from "../../api/product";
import ProductCard from "../../components/productCard";
import ProductCardShimmer from "@/components/shimmer-comonenets/productCard";
import ScreenHeading from "../../components/screenHeading";
import { useThemeStore } from "../../state/theme";
import { useUiStore } from "../../state/ui";
import { fonts } from "../../theme/typography";
import { Ionicons } from "@expo/vector-icons";
import {
  Gesture,
  GestureDetector,
  Directions,
} from "react-native-gesture-handler";
const GAP = 14;
import FilterDrawer, {
  countAppliedFilters,
  filtersToQuery,
} from "../../components/filterDrawer";

function one(value) {
  return Array.isArray(value) ? value[0] : value || "";
}

export default function Products() {
  const params = useLocalSearchParams();
  const source = one(params.source);
  const categoryId = one(params.categoryId);
  const initialSubcategoryId = one(params.subcategoryId);
  const minPrice = one(params.minPrice);
  const maxPrice = one(params.maxPrice);
  const title =
    one(params.title) ||
    (source === "featured"
      ? "Featured"
      : source === "arrivals"
        ? "New arrivals"
        : "Products");
  const showFilters = source !== "featured" && source !== "arrivals";

  const colors = useThemeStore((s) => s.colors);
  const setHideFooter = useUiStore((s) => s.setHideFooter);
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { width } = useWindowDimensions();
  const cardWidth = Math.floor((width - 32 - GAP) / 2);

  const [subcategoryId, setSubcategoryId] = useState(initialSubcategoryId);
  const [subcategories, setSubcategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [appliedFilters, setAppliedFilters] = useState({});
  const [brands, setBrands] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const filterCount = countAppliedFilters(appliedFilters);
  const filterQuery = useMemo(
    () => filtersToQuery(appliedFilters, brands),
    [appliedFilters, brands],
  );

  useEffect(() => {
    setSubcategoryId(initialSubcategoryId);
  }, [initialSubcategoryId]);

  useEffect(() => {
    setHideFooter(filterDrawerOpen);
    return () => setHideFooter(false);
  }, [filterDrawerOpen, setHideFooter]);

  useEffect(() => {
    if (!showFilters || !categoryId) return undefined;
    let active = true;
    getSubcategories(categoryId).then((data) => {
      if (active)
        setSubcategories(data.success ? data.subcategories || [] : []);
    });
    return () => {
      active = false;
    };
  }, [showFilters, categoryId]);

  const loadingMore = useRef(false);
  const skipBrandReset = useRef(true);

  useEffect(() => {
    if (skipBrandReset.current) {
      skipBrandReset.current = false;
      return;
    }
    setAppliedFilters((prev) => ({ ...prev, Brand: [] }));
  }, [categoryId, subcategoryId]);

  const loadProducts = useCallback(async (pageNum = 1) => {
    const data =
      source === "featured"
        ? getFeatureProducts(20)
        : source === "arrivals"
          ? getNewArrivalProducts(20)
          : getProducts({
              categoryId,
              subcategoryId,
              limit: 20,
              page: pageNum,
              ...(minPrice ? { minPrice } : {}),
              ...(maxPrice ? { maxPrice } : {}),
              ...filterQuery,
            });
    const result = await data;
    setHasMore(
      source === "featured" || source === "arrivals"
        ? false
        : Boolean(result.hasMore),
    );
    return result.success ? result.products || [] : [];
  }, [source, categoryId, subcategoryId, filterQuery, minPrice, maxPrice]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setPage(1);
    setHasMore(true);
    loadProducts(1)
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
      setPage(1);
      setProducts(await loadProducts(1));
    } finally {
      setRefreshing(false);
    }
  };

  const loadMore = async () => {
    if (!hasMore || loading || loadingMore.current) return;
    loadingMore.current = true;
    const nextPage = page + 1;
    setPage(nextPage);
    const items = await loadProducts(nextPage);
    setProducts((prev) => [...prev, ...items]);
    loadingMore.current = false;
  };

  const chips = ["", ...subcategories.map((item) => String(item._id))];
  const index = chips.indexOf(String(subcategoryId || ""));
  const chipListRef = useRef(null);
  const chipX = useRef([]);

  const scrollChipIntoView = (chipIndex) => {
    const x = chipX.current[chipIndex];
    if (x == null) return;
    chipListRef.current?.scrollTo({ x: Math.max(0, x), animated: true });
  };

  useEffect(() => {
    scrollChipIntoView(index);
  }, [index]);

  const handleSwipeLeft = () => {
    if (index >= 0 && index < chips.length - 1)
      setSubcategoryId(chips[index + 1]);
  };

  const handleSwipeRight = () => {
    if (index > 0) setSubcategoryId(chips[index - 1]);
  };

  const flingLeft = Gesture.Fling()
    .direction(Directions.LEFT)
    .runOnJS(true)
    .onEnd(handleSwipeLeft);
  const flingRight = Gesture.Fling()
    .direction(Directions.RIGHT)
    .runOnJS(true)
    .onEnd(handleSwipeRight);

  const rememberChip = (chipIndex) => (event) => {
    chipX.current[chipIndex] = event.nativeEvent.layout.x;
    if (chipIndex === index) scrollChipIntoView(chipIndex);
  };

  return (
    <View style={styles.screen}>
      <ScreenHeading title={title} />
      {showFilters && (
        <View style={styles.filterRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open filters"
            onPress={() => setFilterDrawerOpen(true)}
            style={[
              styles.chip,
              styles.filterButton,
              filterCount > 0 && styles.chipActive,
              filterCount > 0 && styles.filterButtonActive,
            ]}
          >
            <Ionicons
              name="filter"
              size={18}
              color={filterCount > 0 ? colors.primaryText : colors.text}
            />
            {filterCount > 0 ? (
              <Text style={styles.filterButtonCount}>{filterCount}</Text>
            ) : null}
          </Pressable>
          <ScrollView
            ref={chipListRef}
            horizontal
            style={styles.filterScroll}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filters}
          >
            <View onLayout={rememberChip(0)}>
              <FilterChip
                label="All"
                active={!subcategoryId}
                onPress={() => setSubcategoryId("")}
                styles={styles}
                colors={colors}
              />
            </View>
            {subcategories.map((item, chipIndex) => (
              <View
                key={String(item._id)}
                onLayout={rememberChip(chipIndex + 1)}
              >
                <FilterChip
                  icon={item.icon}
                  label={item.name}
                  active={String(item._id) === String(subcategoryId)}
                  onPress={() => setSubcategoryId(String(item._id))}
                  styles={styles}
                  colors={colors}
                />
              </View>
            ))}
          </ScrollView>
        </View>
      )}
      <GestureDetector gesture={Gesture.Simultaneous(flingLeft, flingRight)}>
        <View style={styles.listWrap}>
          <FlatList
            data={loading ? [] : products}
            keyExtractor={(item) => String(item._id)}
            numColumns={2}
            columnWrapperStyle={styles.row}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            onEndReachedThreshold={0.5}
            onEndReached={loadMore}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
            ListEmptyComponent={
              loading ? (
                <View style={styles.skeletonGrid}>
                  {Array.from({ length: 4 }, (_, index) => (
                    <ProductCardShimmer key={index} width={cardWidth} />
                  ))}
                </View>
              ) : (
                <View style={styles.emptyState}>
                  {/* img to show atcenter and above text */}
                  <Image
                    source={require("../../../assets/images/Search engines-amico.png")}
                    style={styles.emptyImage}
                  />
                  <Text style={styles.empty}>No matching products found</Text>
                </View>
              )
            }
            renderItem={({ item }) => (
              <ProductCard product={item} width={cardWidth} />
            )}
          />
        </View>
      </GestureDetector>
      <Modal
        visible={filterDrawerOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setFilterDrawerOpen(false)}
      >
        <View style={styles.filterOverlay}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close filters"
            onPress={() => setFilterDrawerOpen(false)}
            style={styles.filterOverlayClose}
          >
            <Ionicons name="chevron-down" size={22} color={colors.text} />
          </Pressable>
          <View style={styles.filterDrawer}>
            <FilterDrawer
              categoryId={categoryId}
              subcategoryId={subcategoryId}
              appliedFilters={appliedFilters}
              visible={filterDrawerOpen}
              onBrandsLoaded={setBrands}
              onApply={(nextFilters, nextBrands) => {
                setBrands(nextBrands || []);
                setAppliedFilters({ ...nextFilters });
                setFilterDrawerOpen(false);
              }}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

function FilterChip({ label, icon, active, onPress, styles, colors }) {
  const contentColor = active ? colors.primaryText : colors.text;
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, active && styles.chipActive]}
    >
      <View style={styles.chipLabel}>
        {icon ? <Ionicons name={icon} size={16} color={contentColor} /> : null}
        <Text style={[styles.chipText, { color: contentColor }]}>{label}</Text>
      </View>
    </Pressable>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.bg },
    listWrap: { flex: 1 },
    filterRow: {
      flexDirection: "row",
      alignItems: "center",
      height: 48,
      paddingLeft: 16,
      paddingBottom: 14,
      gap: 8,
    },
    filterButton: {
      width: 34,
      paddingHorizontal: 0,
      alignItems: "center",
      justifyContent: "center",
    },
    filterButtonActive: {
      width: undefined,
      minWidth: 34,
      paddingHorizontal: 8,
      flexDirection: "row",
      gap: 4,
    },
    filterButtonCount: {
      fontFamily: fonts.bold,
      fontSize: 11,
      color: colors.primaryText,
    },
    filterScroll: { flex: 1, height: 34 },
    filters: { alignItems: "center", paddingRight: 16, gap: 8 },
    chip: {
      height: 34,
      justifyContent: "center",
      paddingHorizontal: 12,
      borderWidth: 1,
      borderColor: colors.borderMuted,
      backgroundColor: colors.surface,
      borderRadius: 17,
    },
    chipActive: { backgroundColor: colors.primary, borderColor: colors.bg },
    chipText: {
      fontFamily: fonts.medium,
      fontSize: 12,
      letterSpacing: 0.4,
      color: colors.text,
    },
    list: { flexGrow: 1, paddingHorizontal: 16, paddingBottom: 24, gap: 18 },
    row: { gap: GAP },
    skeletonGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      columnGap: GAP,
      rowGap: 18,
    },
    emptyState: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: 16,
    },
    empty: {
      fontFamily: fonts.regular,
      fontSize: 14,
      color: colors.textMuted,
      textAlign: "center",
    },
    emptyImage: {
      width: 120,
      height: 120,
      marginBottom: 16,
      resizeMode: "contain",
    },
    chipLabel: { flexDirection: "row", alignItems: "center", gap: 8 },
    filterOverlay: {
      flex: 1,
      justifyContent: "flex-end",
      backgroundColor: "rgba(0, 0, 0, 0.5)",
    },
    filterDrawer: { height: "70%", backgroundColor: colors.bg },
    filterOverlayClose: {
      alignSelf: "center",
      marginBottom: 16,
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.bg,
      borderWidth: 1,
      borderColor: colors.borderMuted,
      justifyContent: "center",
      alignItems: "center",
    },
  });
}
