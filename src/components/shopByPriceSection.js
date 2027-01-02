import { useMemo } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useThemeStore } from '../state/theme';
import { fonts } from '../theme/typography';

const PRICE_CHIPS = [
  { label: 'Under ₹299', title: 'Under ₹299', maxPrice: '299' },
  { label: 'Under ₹500', title: 'Under ₹500', maxPrice: '500' },
  { label: 'Under ₹1,000', title: 'Under ₹1,000', maxPrice: '1000' },
  { label: 'Above ₹1,000', title: 'Above ₹1,000', minPrice: '1000' },
];

function openPriceList({ title, minPrice, maxPrice }) {
  router.push({
    pathname: '/products',
    params: {
      source: 'price',
      title,
      ...(minPrice ? { minPrice } : {}),
      ...(maxPrice ? { maxPrice } : {}),
    },
  });
}

export default function ShopByPriceSection() {
  const colors = useThemeStore((s) => s.colors);
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <Text style={styles.title}>Shop by price</Text>
      </View>

      <Pressable
        style={styles.banner}
        onPress={() => openPriceList({ title: 'Under ₹499', maxPrice: '499' })}
      >
        <Text style={styles.bannerEyebrow}>Budget finds</Text>
        <Text style={styles.bannerTitle}>UNDER ₹499</Text>
        <Text style={styles.bannerSub}>Everyday picks at a lighter price</Text>
        <View style={styles.bannerCta}>
          <Text style={styles.bannerCtaText}>Shop now</Text>
        </View>
      </Pressable>

      <View style={styles.chips}>
        {PRICE_CHIPS.map((chip) => (
          <Pressable
            key={chip.label}
            style={styles.chip}
            onPress={() => openPriceList(chip)}
          >
            <Text style={styles.chipText}>{chip.label}</Text>
          </Pressable>
        ))}
      </View>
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
    banner: {
      marginHorizontal: 16,
      paddingHorizontal: 18,
      paddingVertical: 20,
      backgroundColor: '#111111',
    },
    bannerEyebrow: {
      fontFamily: fonts.medium,
      fontSize: 11,
      letterSpacing: 1.2,
      textTransform: 'uppercase',
      color: '#CFCFCF',
    },
    bannerTitle: {
      marginTop: 6,
      fontFamily: fonts.bold,
      fontSize: 28,
      letterSpacing: 1,
      color: '#FFFFFF',
    },
    bannerSub: {
      marginTop: 6,
      fontFamily: fonts.regular,
      fontSize: 13,
      color: '#CFCFCF',
    },
    bannerCta: {
      alignSelf: 'flex-start',
      marginTop: 16,
      backgroundColor: '#FFFFFF',
      paddingHorizontal: 14,
      paddingVertical: 8,
    },
    bannerCtaText: {
      fontFamily: fonts.bold,
      fontSize: 12,
      letterSpacing: 0.8,
      textTransform: 'uppercase',
      color: '#111111',
    },
    chips: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      paddingHorizontal: 16,
      marginTop: 12,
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
      letterSpacing: 0.6,
      textTransform: 'uppercase',
      color: colors.text,
    },
  });
}
