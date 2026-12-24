import { useEffect, useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { getSubcategories } from '../../api/category';
import OverlayCard from '../../components/overlayCard';
import ScreenHeading from '../../components/screenHeading';
import { useThemeStore } from '../../state/theme';
import { fonts } from '../../theme/typography';

const GAP = 10;

export default function Subcategories() {
  const params = useLocalSearchParams();
  const categoryId = Array.isArray(params.categoryId) ? params.categoryId[0] : params.categoryId;
  const name = Array.isArray(params.name) ? params.name[0] : params.name;
  const colors = useThemeStore((s) => s.colors);
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { width } = useWindowDimensions();
  const cardWidth = Math.floor((width - 32 - GAP) / 2);
  const cardHeight = Math.round(cardWidth * 1.2);

  const [subcategories, setSubcategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!categoryId) {
      setLoading(false);
      return undefined;
    }

    let active = true;

    getSubcategories(categoryId)
      .then((data) => {
        if (!active) return;
        setSubcategories(data.success ? data.subcategories || [] : []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [categoryId]);

  const title = typeof name === 'string' && name ? name : 'Subcategories';

  return (
    <View style={styles.screen}>
      <ScreenHeading title={title} />
      {loading ? (
        <View style={styles.skeletonGrid}>
          {Array.from({ length: 6 }, (_, index) => (
            <View key={index} style={[styles.skeleton, { width: cardWidth, height: cardHeight }]} />
          ))}
        </View>
      ) : subcategories.length === 0 ? (
        <Text style={styles.empty}>No subcategories yet</Text>
      ) : (
        <FlatList
          data={subcategories}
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
                  pathname: '/products',
                  params: {
                    source: 'category',
                    categoryId: String(categoryId),
                    subcategoryId: String(item._id),
                    title: name || 'Products',
                  },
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
