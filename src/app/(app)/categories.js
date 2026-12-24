import { useEffect, useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { router } from 'expo-router';
import getCategories from '../../api/category';
import OverlayCard from '../../components/overlayCard';
import ScreenHeading from '../../components/screenHeading';
import { useThemeStore } from '../../state/theme';
import { fonts } from '../../theme/typography';

const GAP = 10;

export default function Categories() {
  const colors = useThemeStore((s) => s.colors);
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { width } = useWindowDimensions();
  const cardWidth = Math.floor((width - 32 - GAP) / 2);
  const cardHeight = Math.round(cardWidth * 1.2);

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    getCategories()
      .then((data) => {
        if (!active) return;
        const list = data.success ? data.categories || [] : [];
        setCategories([...list].sort((a, b) => String(a.name).localeCompare(String(b.name))));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <View style={styles.screen}>
      <ScreenHeading title="Categories" />
      {loading ? (
        <View style={styles.skeletonGrid}>
          {Array.from({ length: 6 }, (_, index) => (
            <View key={index} style={[styles.skeleton, { width: cardWidth, height: cardHeight }]} />
          ))}
        </View>
      ) : categories.length === 0 ? (
        <Text style={styles.empty}>No categories yet</Text>
      ) : (
        <FlatList
          data={categories}
          keyExtractor={(item) => String(item._id)}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <OverlayCard
              title={item.name}
              icon={item.icon}
              width={cardWidth}
              height={cardHeight}
              onPress={() =>
                router.push({
                  pathname: '/subcategories',
                  params: { categoryId: String(item._id), name: item.name },
                })
              }
            />
          )}
        />
      )}
    </View>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.bg,
    },
    list: {
      paddingHorizontal: 16,
      paddingBottom: 24,
      gap: GAP,
    },
    row: {
      gap: GAP,
    },
    skeletonGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: GAP,
      paddingHorizontal: 16,
    },
    skeleton: {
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
