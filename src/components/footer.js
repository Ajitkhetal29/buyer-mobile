import { View, Text, Pressable, StyleSheet } from 'react-native';
import { usePathname, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FOOTER_TABS } from '../constants/nav';
import colors from '../theme/colors';

export default function Footer() {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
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
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
    paddingTop: 8,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  label: {
    fontSize: 12,
  },
});
