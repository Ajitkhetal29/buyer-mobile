import { useMemo } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '../state/theme';
import { fonts } from '../theme/typography';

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

export default function OverlayCard({ title, width, height, onPress }) {
  const colors = useThemeStore((s) => s.colors);
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      disabled={!onPress}
      style={[styles.card, { width, height }]}
    >
      <Ionicons name={iconFor(title)} size={30} color={colors.text} />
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
