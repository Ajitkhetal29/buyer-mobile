import { useMemo } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useThemeStore } from '../state/theme';
import { fonts } from '../theme/typography';
import { useRouter } from 'expo-router';

export default function Header({ onMenu, onBell }) {
  const insets = useSafeAreaInsets();
  const colors = useThemeStore((s) => s.colors);
  const styles = useMemo(() => createStyles(colors), [colors]);
  const router = useRouter();
  return (
    <View style={[styles.bar, { paddingTop: insets.top + 10 }]}>
      <View style={styles.left}>
        <Pressable onPress={onMenu} hitSlop={12}>
          <Ionicons name="menu" size={28} color={colors.text} />
        </Pressable>
        <Text style={styles.title}>Shopzo</Text>
      </View>

      <Pressable onPress={() => router.push('/wishlist')} hitSlop={12}>
        <Ionicons name="heart-outline" size={26} color={colors.text} />
      </Pressable>
    </View>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    bar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      marginTopTop: 20,
      paddingBottom: 14,
      backgroundColor: colors.bg,
    },
    left: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    title: {
      fontFamily: fonts.bold,
      fontSize: 30,
      color: colors.text,
      letterSpacing: 2,
      textTransform: 'uppercase',
      lineHeight: 34,
    },
  });
}
