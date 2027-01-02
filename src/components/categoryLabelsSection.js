import { useEffect, useMemo, useState } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import getCategories from '../api/category';
import { useThemeStore } from '../state/theme';
import { fonts } from '../theme/typography';
import CategoryRowShimmer from '@/components/shimmer-comonenets/categoryRow';
import { Ionicons } from '@expo/vector-icons';




export default function CategoryLabelsSection({ refreshKey, onRefreshComplete }) {
  const colors = useThemeStore((s) => s.colors);
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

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
        <Pressable hitSlop={8} onPress={() => router.push('/category')}>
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
              onPress={() => router.push('/category')}
            >
              <Ionicons name={item.icon} size={22} color={colors.text} />
              <Text style={styles.chipText} numberOfLines={2}>{item.name}</Text>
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
      width: 84,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      borderWidth: 1,
      borderColor: colors.borderMuted,
      backgroundColor: colors.surface,
      paddingHorizontal: 8,
      paddingVertical: 12,
    },
    chipText: {
      fontFamily: fonts.medium,
      fontSize: 11,
      letterSpacing: 0.6,
      textTransform: 'uppercase',
      textAlign: 'center',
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
