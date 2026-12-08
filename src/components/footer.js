import { useMemo } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { usePathname, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FOOTER_TABS } from '../constants/nav';
import { useThemeStore } from '../state/theme';

export default function Footer() {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const colors = useThemeStore((s) => s.colors);
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 12) }]}
    >
      <View style={styles.bar}>
        {FOOTER_TABS.map((tab) => {
          const active = pathname === tab.href || pathname.startsWith(tab.href + '/');
          const color = active ? colors.primary : colors.textMuted;

          return (
            <Pressable
              key={tab.href}
              style={styles.item}
              onPress={() => router.replace(tab.href)}
            >
              <Ionicons name={tab.icon} size={22} color={color} />
              <Text style={[styles.label, { color }]}>{tab.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    wrap: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      paddingHorizontal: 20,
    },
    bar: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surface,
      borderRadius: 32,
      borderWidth: 1,
      borderColor: colors.borderSoft,
      paddingVertical: 12,
      paddingHorizontal: 8,
      shadowColor: colors.shadow,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.12,
      shadowRadius: 20,
      elevation: 10,
    },
    item: {
      flex: 1,
      alignItems: 'center',
      gap: 4,
    },
    label: {
      fontSize: 11,
      fontWeight: '600',
    },
  });
}
