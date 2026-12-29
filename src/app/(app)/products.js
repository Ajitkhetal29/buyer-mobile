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
import { getFeatureProducts, getProducts } from "../../api/product";
import ProductCard from "../../components/productCard";
import ProductCardShimmer from "@/components/shimmer-comonenets/productCard";
import ScreenHeading from "../../components/screenHeading";
import { useThemeStore } from "../../state/theme";
import { fonts } from "../../theme/typography";
import { Ionicons } from "@expo/vector-icons";
import {
  Gesture,
  GestureDetector,
  Directions,
} from "react-native-gesture-handler";
const GAP = 14;
import FilterDrawer from "../../components/filterDrawer";

function one(value) {
  return Array.isArray(value) ? value[0] : value || "";
}

export default function Products() {
  const params = useLocalSearchParams();
  const source = one(params.source);
  const categoryId = one(params.categoryId);
  const initialSubcategoryId = one(params.subcategoryId);
  const title =
    one(params.title) || (source === "featured" ? "Featured" : "Products");
  const showFilters = source !== "featured";

  const colors = useThemeStore((s) => s.colors);
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { width } = useWindowDimensions();
  const cardWidth = Math.floor((width - 32 - GAP) / 2);

  const [subcategoryId, setSubcategoryId] = useState(initialSubcategoryId);
  const [subcategories, setSubcategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

  useEffect(() => {
    setSubcategoryId(initialSubcategoryId);
  }, [initialSubcategoryId]);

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

  const loadProducts = useCallback(async () => {
    const data =
      source === "featured"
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
            style={[styles.chip, styles.filterButton]}
          >
            <Ionicons name="filter" size={18} color={colors.text} />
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
      <Modal visible={filterDrawerOpen} animationType="slide" transparent>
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
            <FilterDrawer />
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
    filterButton: { width: 34, paddingHorizontal: 0, alignItems: "center" },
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
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      justifyContent: "flex-end",
      backgroundColor: "rgba(0, 0, 0, 0.5)",
      zIndex: 1000,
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
