import { useEffect, useMemo, useRef, useState } from "react";
import { View, Text, FlatList, Pressable, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import SearchBar from "./searchBar";
import { getBrands } from "../api/product";
import { useThemeStore } from "../state/theme";
import { fonts } from "../theme/typography";

const SORT_OPTIONS = [
  "Newest First",
  "Oldest First",
  "Price: Low to High",
  "Price: High to Low",
  "Rating: High to Low",
  "Rating: Low to High",
];

const PRICE_OPTIONS = [
  "Price: Under 299",
  "Price: Under 500",
  "Price: Under 1000",
  "Price: Above 1000",
  "Price: Above 4500",
];

const SORT_MAP = {
  "Newest First": "newest",
  "Oldest First": "oldest",
  "Price: Low to High": "price_asc",
  "Price: High to Low": "price_desc",
  "Rating: High to Low": "rating_desc",
  "Rating: Low to High": "rating_asc",
};

const PRICE_MAP = {
  "Price: Under 299": { maxPrice: 299 },
  "Price: Under 500": { maxPrice: 500 },
  "Price: Under 1000": { maxPrice: 1000 },
  "Price: Above 1000": { minPrice: 1000 },
  "Price: Above 4500": { minPrice: 4500 },
};

export function countAppliedFilters(filters = {}) {
  let count = 0;
  if (filters.Sort?.[0] && filters.Sort[0] !== "Newest First") count += 1;
  if (filters.Price?.[0]) count += 1;
  count += filters.Brand?.length || 0;
  return count;
}

export function filtersToQuery(filters = {}, brands = []) {
  const sortLabel = filters.Sort?.[0];
  const priceLabel = filters.Price?.[0];
  const brandNames = filters.Brand || [];

  return {
    sort: SORT_MAP[sortLabel] || "newest",
    ...(PRICE_MAP[priceLabel] || {}),
    vendorIds: brands
      .filter((brand) => brandNames.includes(brand.name))
      .map((brand) => String(brand._id)),
  };
}

function tabCount(title, filters = {}) {
  if (title === "Sort") {
    return filters.Sort?.[0] && filters.Sort[0] !== "Newest First" ? 1 : 0;
  }
  if (title === "Price") return filters.Price?.[0] ? 1 : 0;
  if (title === "Brand") return filters.Brand?.length || 0;
  return 0;
}

export default function FilterDrawer({
  categoryId,
  subcategoryId,
  appliedFilters = {},
  visible,
  onApply,
  onBrandsLoaded,
}) {
  const [brands, setBrands] = useState([]);
  const colors = useThemeStore((s) => s.colors);
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [filterTitle, setFilterTitle] = useState("Sort");
  const [selectedFilters, setSelectedFilters] = useState(appliedFilters);
  const selectedFiltersRef = useRef(selectedFilters);
  const brandsRef = useRef(brands);
  selectedFiltersRef.current = selectedFilters;
  brandsRef.current = brands;

  useEffect(() => {
    if (visible) setSelectedFilters(appliedFilters);
  }, [visible, appliedFilters]);

  useEffect(() => {
    setSelectedFilters((prev) =>
      prev.Brand?.length ? { ...prev, Brand: [] } : prev,
    );
  }, [categoryId, subcategoryId]);

  useEffect(() => {
    let active = true;
    getBrands({ categoryId, subcategoryId }).then((data) => {
      const next = data.success ? data.brands || [] : [];
      if (!active) return;
      setBrands(next);
      onBrandsLoaded?.(next);
    });
    return () => {
      active = false;
    };
  }, [categoryId, subcategoryId]);

  const filterOptions = useMemo(
    () => [
      { title: "Sort", items: SORT_OPTIONS, multiple: false },
      { title: "Price", items: PRICE_OPTIONS, multiple: false },
      {
        title: "Brand",
        items: brands.map((brand) => brand.name),
        multiple: true,
      },
    ],
    [brands],
  );

  const current = filterOptions.find((item) => item.title === filterTitle);
  const selected = selectedFilters[filterTitle] || [];

  const toggle = (item) => {
    const isOn = selected.includes(item);
    const next = current.multiple
      ? isOn
        ? selected.filter((v) => v !== item)
        : [...selected, item]
      : isOn
        ? []
        : [item];
    setSelectedFilters({ ...selectedFilters, [filterTitle]: next });
  };

  const iconFor = (isOn) => {
    if (current.multiple) return isOn ? "checkbox" : "square-outline";
    return isOn ? "radio-button-on" : "radio-button-off";
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Filter and Sort</Text>
      <SearchBar placeholder="Search filters" />

      <View style={styles.body}>
        <View style={styles.left}>
          <FlatList
            data={filterOptions}
            keyExtractor={(item) => item.title}
            extraData={[filterTitle, selectedFilters]}
            renderItem={({ item }) => {
              const active = item.title === filterTitle;
              const count = tabCount(item.title, selectedFilters);
              return (
                <Pressable
                  onPress={() => setFilterTitle(item.title)}
                  style={[styles.tab, active && styles.tabActive]}
                >
                  <Text
                    style={[
                      styles.tabText,
                      active && styles.tabTextActive,
                      count > 0 && styles.tabTextApplied,
                    ]}
                  >
                    {item.title}
                  </Text>
                  {count > 0 ? (
                    <View style={styles.tabCount}>
                      <Text style={styles.tabCountText}>{count}</Text>
                    </View>
                  ) : null}
                </Pressable>
              );
            }}
          />
        </View>

        <View style={styles.right}>
          <FlatList
            data={current.items}
            keyExtractor={(item) => item}
            extraData={selected}
            renderItem={({ item }) => {
              const isOn = selected.includes(item);
              return (
                <Pressable onPress={() => toggle(item)} style={styles.option}>
                  <Ionicons
                    name={iconFor(isOn)}
                    size={20}
                    color={isOn ? colors.primary : colors.textMuted}
                  />
                  <Text style={styles.optionText}>{item}</Text>
                </Pressable>
              );
            }}
          />
        </View>
      </View>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Apply filters"
          style={styles.apply}
          onPress={() => onApply?.(selectedFiltersRef.current, brandsRef.current)}
        >
          <Text style={styles.applyText}>Apply</Text>
        </Pressable>
      </View>
    </View>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.bg },
    heading: {
      paddingHorizontal: 16,
      paddingTop: 16,
      paddingBottom: 8,
      fontFamily: fonts.semiBold,
      fontSize: 18,
      color: colors.text,
    },
    body: {
      flex: 1,
      flexDirection: "row",
      marginTop: 12,
      borderTopWidth: 1,
      borderColor: colors.borderSoft,
    },
    left: { width: "30%", backgroundColor: colors.bgMuted },
    right: { flex: 1 },
    tab: {
      paddingVertical: 16,
      paddingHorizontal: 12,
      borderRightWidth: 3,
      borderRightColor: "transparent",
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 6,
    },
    tabActive: { backgroundColor: colors.bg, borderRightColor: colors.primary },
    tabText: {
      flex: 1,
      fontFamily: fonts.regular,
      fontSize: 14,
      color: colors.textMuted,
    },
    tabTextActive: { fontFamily: fonts.semiBold, color: colors.text },
    tabTextApplied: { fontFamily: fonts.semiBold, color: colors.text },
    tabCount: {
      minWidth: 16,
      height: 16,
      paddingHorizontal: 4,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.primary,
    },
    tabCountText: {
      fontFamily: fonts.bold,
      fontSize: 9,
      letterSpacing: 0.4,
      color: colors.primaryText,
    },
    option: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      paddingVertical: 14,
      paddingHorizontal: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.borderSoft,
    },
    optionText: {
      flex: 1,
      fontFamily: fonts.regular,
      fontSize: 14,
      color: colors.text,
    },
    footer: {
      padding: 16,
      borderTopWidth: 1,
      borderTopColor: colors.borderSoft,
    },
    apply: {
      height: 48,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.primary,
    },
    applyText: {
      fontFamily: fonts.semiBold,
      fontSize: 15,
      color: colors.primaryText,
    },
  });
}
