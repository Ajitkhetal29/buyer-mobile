import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useThemeStore } from '../state/theme';
import { fonts } from '../theme/typography';

export default function SearchBar() {
  const colors = useThemeStore((state) => state.colors);
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Search products"
      onPress={() => router.push('/search')}
      style={styles.container}
    >
      <Ionicons name="search-outline" size={20} color={colors.textMuted} />
      <Text style={styles.placeholder}>Search products, brands and more</Text>
    </Pressable>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    container: {
      minHeight: 48,
      marginHorizontal: 16,
      marginTop: 8,
      marginBottom: 4,
      paddingHorizontal: 14,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.borderMuted,
    },
    placeholder: {
      color: colors.textMuted,
      fontFamily: fonts.regular,
      fontSize: 14,
    },
  });
}
