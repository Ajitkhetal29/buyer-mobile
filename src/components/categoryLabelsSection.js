import { useEffect, useMemo, useState } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import getCategories from '../api/category';
import { useThemeStore } from '../state/theme';
import { fonts } from '../theme/typography';
import { Ionicons } from '@expo/vector-icons';
import CategoryRowShimmer from '@/components/shimmer-comonenets/categoryRow';




export default function CategoryLabelsSection({ refreshKey, onRefreshComplete }) {
  const colors = useThemeStore((s) => s.colors);
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);



  const ICONS = [
    ['mobile', 'phone-portrait-outline'],
    ['phone', 'phone-portrait-outline'],
    ['laptop', 'laptop-outline'],
    ['tablet', 'tablet-portrait-outline'],
    ['watch', 'watch-outline'],
    ['headphone', 'headset-outline'],
    ['earbud', 'headset-outline'],
    ['speaker', 'volume-high-outline'],
    ['power', 'battery-charging-outline'],
    ['charger', 'battery-charging-outline'],
    ['cable', 'battery-charging-outline'],
    ['camera', 'camera-outline'],
    ['computer', 'desktop-outline'],
    ['clothing', 'shirt-outline'],
    ['footwear', 'walk-outline'],
    ['bag', 'bag-handle-outline'],
    ['wallet', 'wallet-outline'],
    ['sunglass', 'glasses-outline'],
    ['jewelry', 'diamond-outline'],
    ['skincare', 'water-outline'],
    ['hair', 'cut-outline'],
    ['makeup', 'color-palette-outline'],
    ['perfume', 'flask-outline'],
    ['fragrance', 'flask-outline'],
    ['grooming', 'cut-outline'],
    ['hygiene', 'body-outline'],
    ['cookware', 'restaurant-outline'],
    ['appliance', 'flash-outline'],
    ['storage', 'cube-outline'],
    ['container', 'cube-outline'],
    ['dinner', 'restaurant-outline'],
    ['decor', 'flower-outline'],
    ['lighting', 'bulb-outline'],
    ['bedding', 'bed-outline'],
    ['curtain', 'bed-outline'],
    ['cleaning', 'sparkles-outline'],
    ['snack', 'fast-food-outline'],
    ['beverage', 'cafe-outline'],
    ['spice', 'flame-outline'],
    ['organic', 'leaf-outline'],
    ['gym', 'barbell-outline'],
    ['yoga', 'body-outline'],
    ['outdoor', 'compass-outline'],
    ['tracker', 'fitness-outline'],
    ['cycling', 'bicycle-outline'],
    ['educational', 'school-outline'],
    ['board', 'grid-outline'],
    ['puzzle', 'extension-puzzle-outline'],
    ['academic', 'school-outline'],
    ['notebook', 'document-text-outline'],
    ['stationery', 'document-text-outline'],
    ['book', 'book-outline'],
    ['novel', 'book-outline'],
    ['art', 'color-palette-outline'],
    ['office', 'briefcase-outline'],
    ['helmet', 'shield-outline'],
    ['bike', 'bicycle-outline'],
    ['car', 'car-outline'],
    ['pet', 'paw-outline'],
    ['toy', 'game-controller-outline'],
    ['game', 'game-controller-outline'],
    ['electronic', 'hardware-chip-outline'],
    ['fashion', 'shirt-outline'],
    ['beauty', 'sparkles-outline'],
    ['kitchen', 'restaurant-outline'],
    ['home', 'home-outline'],
    ['grocery', 'basket-outline'],
    ['food', 'nutrition-outline'],
    ['sport', 'barbell-outline'],
    ['fitness', 'fitness-outline'],
    ['accessor', 'pricetag-outline'],
  ];

  function iconFor(title) {
    const value = String(title || '').toLowerCase();
    const words = value.replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean);

    // Match complete words first so short keywords such as "car" do not match
    // inside longer words such as "care".
    const exactMatch = ICONS.find(([word]) => words.includes(word));
    if (exactMatch) return exactMatch[1];

    // Keep compound-name matching for cases such as "haircare", "skincare",
    // and "headphones", while ignoring very short keywords.
    const match = ICONS.find(([word]) => word.length >= 4 && value.includes(word));
    return match ? match[1] : 'grid-outline';
  }

  useEffect(() => {
    let active = true;

    getCategories()
      .then((data) => {
        if (!active) return;
        const list = data.success ? data.categories || [] : [];
        setCategories(
          [...list].sort((a, b) => String(a.name).localeCompare(String(b.name))),
        );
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
        <Text style={styles.title}>Categories</Text>
        <Pressable hitSlop={8} onPress={() => router.push('/categories')}>
          <Text style={styles.seeAll}>See all</Text>
        </Pressable>
      </View>

      {loading ? (
        <CategoryRowShimmer />
      ) : categories.length === 0 ? (
        <Text style={styles.empty}>No categories yet</Text>
      ) : (
        <FlatList
          horizontal
          data={categories}
          keyExtractor={(item) => String(item._id)}
          showsHorizontalScrollIndicator={false}
          nestedScrollEnabled
          contentContainerStyle={styles.list}
          ItemSeparatorComponent={() => <View style={styles.gap} />}
          renderItem={({ item }) => (
            <Pressable
              style={styles.chip}
              onPress={() =>
                router.push({
                  pathname: '/subcategories',
                  params: { categoryId: String(item._id), name: item.name },
                })
              }
            >
              {/* <Ionicons name={iconFor(item.name)} size={30} color={colors.text} /> */}
              <Text style={styles.chipText}>{item.name}</Text>
            </Pressable>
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
      width: 8,
    },
    chip: {
      borderWidth: 1,
      borderColor: colors.borderMuted,
      backgroundColor: colors.surface,
      paddingHorizontal: 14,
      paddingVertical: 10,
    },
    chipText: {
      fontFamily: fonts.medium,
      fontSize: 12,
      letterSpacing: 0.8,
      textTransform: 'uppercase',
      color: colors.text,
    },
    empty: {
      paddingHorizontal: 16,
      fontFamily: fonts.regular,
      fontSize: 14,
      color: colors.textMuted,
    },
   
  });
}
