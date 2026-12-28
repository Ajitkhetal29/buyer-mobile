import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '@/state/theme';
import { fonts } from '@/theme/typography';

const GAP = 10;
const FALLBACK_ICON = 'grid-outline';

function columnCount(width) {
  if (width >= 1100) return 6;
  if (width >= 840) return 5;
  if (width >= 600) return 4;
  return 3;
}

export default function CategorySection({ title, subcategories = [], onPress }) {
  const colors = useThemeStore((s) => s.colors);
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { width } = useWindowDimensions();
  const columns = columnCount(width);
  const cardSize = Math.floor((width - 32 - GAP * (columns - 1)) / columns);

  return (
    <View style={styles.section}>
      <Text style={styles.title}>{title}</Text>
      {subcategories.length === 0 ? (
        <Text style={styles.empty}>No subcategories yet</Text>
      ) : (
        <View style={styles.grid}>
          {subcategories.map((item) => {
            const iconName = typeof item.icon === 'string' && item.icon.trim() ? item.icon.trim() : FALLBACK_ICON;
            return (
              <Pressable
                key={String(item._id)}
                accessibilityRole="button"
                accessibilityLabel={item.name}
                onPress={() => onPress?.(item)}
                style={[styles.card, { width: cardSize, height: cardSize }]}
              >
                <Ionicons name={iconName} size={22} color={colors.text} />
                <Text style={styles.cardText} numberOfLines={2}>{item.name}</Text>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    section: {
      paddingHorizontal: 16,
      paddingTop: 8,
      paddingBottom: 18,
    },
    title: {
      fontFamily: fonts.bold,
      fontSize: 16,
      letterSpacing: 1.2,
      textTransform: 'uppercase',
      color: colors.text,
      marginBottom: 12,
    },
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: GAP,
    },
    card: {
      backgroundColor: colors.bgMuted,
      borderWidth: 1,
      borderColor: colors.borderSoft,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      paddingHorizontal: 8,
      paddingVertical: 10,
    },
    cardText: {
      fontFamily: fonts.medium,
      fontSize: 11,
      letterSpacing: 0.4,
      textAlign: 'center',
      textTransform: 'uppercase',
      color: colors.text,
    },
    empty: {
      fontFamily: fonts.regular,
      fontSize: 13,
      color: colors.textMuted,
    },
  });
}
