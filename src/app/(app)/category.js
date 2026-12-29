import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import getCategories, { getSubcategories } from '../../api/category';
import CategorySection from '../../components/categorySection';
import SearchBarComponent from '../../components/searchBar';
import { useThemeStore } from '../../state/theme';
import { fonts } from '../../theme/typography';

export default function Category() {
  const colors = useThemeStore((s) => s.colors);
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    getCategories()
      .then(async (data) => {
        const list = data.success ? data.categories || [] : [];
        const sorted = [...list].sort((a, b) => String(a.name).localeCompare(String(b.name)));
        const withSubs = await Promise.all(
          sorted.map(async (category) => {
            const result = await getSubcategories(category._id);
            return {
              ...category,
              subcategories: result.success ? result.subcategories || [] : [],
            };
          }),
        );
        if (active) setSections(withSubs);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <SearchBarComponent placeholder="Search categories" />
      {loading ? (
        <View style={styles.loading}>
          <View style={[styles.loadingTitle, { backgroundColor: colors.bgMuted }]} />
          <View style={styles.loadingRow}>
            {Array.from({ length: 3 }, (_, index) => (
              <View key={index} style={[styles.loadingCard, { backgroundColor: colors.bgMuted }]} />
            ))}
          </View>
        </View>
      ) : sections.length === 0 ? (
        <Text style={styles.empty}>No categories yet</Text>
      ) : (
        sections.map((section) => (
          <CategorySection
            key={String(section._id)}
            title={section.name}
            subcategories={section.subcategories}
            onPress={(item) =>
              router.push({
                pathname: '/products',
                params: {
                  source: 'category',
                  categoryId: String(section._id),
                  subcategoryId: String(item._id),
                  title: section.name,
                },
              })
            }
          />
        ))
      )}
    </ScrollView>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.bg,
    },
    content: {
      paddingBottom: 24,
    },
    empty: {
      paddingHorizontal: 16,
      fontFamily: fonts.regular,
      fontSize: 14,
      color: colors.textMuted,
    },
    loading: {
      paddingHorizontal: 16,
      paddingTop: 8,
      gap: 12,
    },
    loadingTitle: {
      width: 140,
      height: 16,
    },
    loadingRow: {
      flexDirection: 'row',
      gap: 10,
    },
    loadingCard: {
      flex: 1,
      aspectRatio: 1,
    },
  });
}
