import { useMemo } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '../state/theme';
import { fonts } from '../theme/typography';

const FALLBACK_ICON = 'grid-outline';

export default function OverlayCard({ title, icon, width, height, onPress }) {
  const colors = useThemeStore((s) => s.colors);
  const styles = useMemo(() => createStyles(colors), [colors]);
  const iconName = typeof icon === 'string' && icon.trim() ? icon.trim() : FALLBACK_ICON;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      disabled={!onPress}
      style={[styles.card, { width, height }]}
    >
      <Ionicons name={iconName} size={30} color={colors.text} />
      <Text style={styles.title}>{title}</Text>
    </Pressable>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    card: {
      backgroundColor: colors.bgMuted,
      borderWidth: 1,
      borderColor: colors.borderSoft,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
      paddingHorizontal: 12,
    },
    title: {
      color: colors.text,
      fontFamily: fonts.bold,
      fontSize: 13,
      letterSpacing: 0.8,
      textAlign: 'center',
      textTransform: 'uppercase',
    },
  });
}
