import { useEffect, useMemo, useState } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import getCategories from '../api/category';
import { useThemeStore } from '../state/theme';
import { fonts } from '../theme/typography';

export default function CategoryLabelsSection() {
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
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <View style={styles.section}>
      <Text style={styles.title}>Categories</Text>

      {loading ? (
        <View style={styles.skeletonRow}>
          <View style={styles.skeleton} />
          <View style={styles.skeleton} />
          <View style={[styles.skeleton, styles.skeletonShort]} />
        </View>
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
            <View style={styles.chip}>
              <Text style={styles.chipText}>{item.name}</Text>
            </View>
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
    title: {
      fontFamily: fonts.bold,
      fontSize: 18,
      letterSpacing: 1.4,
      textTransform: 'uppercase',
      color: colors.text,
      paddingHorizontal: 16,
      marginBottom: 14,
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
    skeletonRow: {
      flexDirection: 'row',
      gap: 8,
      paddingHorizontal: 16,
    },
    skeleton: {
      width: 96,
      height: 36,
      backgroundColor: colors.bgMuted,
    },
    skeletonShort: {
      width: 72,
    },
    empty: {
      paddingHorizontal: 16,
      fontFamily: fonts.regular,
      fontSize: 14,
      color: colors.textMuted,
    },
  });
}
