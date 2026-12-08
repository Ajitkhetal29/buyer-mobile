import { useMemo } from 'react';
import { View, Text, Pressable, StyleSheet, Modal, Switch } from 'react-native';
import { router, usePathname } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DRAWER_LINKS } from '../constants/nav';
import { useAuthStore } from '../state/auth';
import { useThemeStore } from '../state/theme';
import { logout } from '../api/auth';
import { fonts } from '../theme/typography';

export default function Drawer({ open, onClose }) {
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const colors = useThemeStore((s) => s.colors);
  const mode = useThemeStore((s) => s.mode);
  const toggleTheme = useThemeStore((s) => s.toggle);
  const styles = useMemo(() => createStyles(colors), [colors]);
  const isDark = mode === 'dark';

  const go = (href) => {
    onClose();
    router.push(href);
  };

  const onLogout = async () => {
    onClose();
    await logout();
    router.replace('/welcome');
  };

  const initial = (user?.name || user?.email || 'S').trim().charAt(0).toUpperCase();

  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={[styles.panel, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 12 }]}>
          <View style={styles.panelHeader}>
            <Text style={styles.brand}>Shopzo</Text>
            <Pressable onPress={onClose} hitSlop={12} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color={colors.text} />
            </Pressable>
          </View>

          <Pressable style={styles.profileCard} onPress={() => go('/profile')}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initial}</Text>
            </View>
            <View style={styles.profileMeta}>
              <Text style={styles.profileName} numberOfLines={1}>
                {user?.name || 'Welcome'}
              </Text>
              <Text style={styles.profileEmail} numberOfLines={1}>
                {user?.email || 'View your profile'}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </Pressable>

          <View style={styles.nav}>
            {DRAWER_LINKS.map((link) => {
              const active =
                pathname === link.href || pathname.startsWith(link.href + '/');
              const color = active ? colors.primary : colors.textMuted;

              return (
                <Pressable
                  key={link.href}
                  style={[styles.link, active && styles.linkActive]}
                  onPress={() => go(link.href)}
                >
                  <Ionicons name={link.icon} size={20} color={color} />
                  <Text style={[styles.linkText, { color }, active && styles.linkTextActive]}>
                    {link.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.footer}>
            <View style={styles.themeRow}>
              <View style={styles.themeLeft}>
                <Ionicons
                  name={isDark ? 'moon' : 'sunny-outline'}
                  size={20}
                  color={colors.text}
                />
                <Text style={styles.themeLabel}>{isDark ? 'Dark' : 'Light'} mode</Text>
              </View>
              <Switch
                value={isDark}
                onValueChange={() => toggleTheme()}
                trackColor={{ false: colors.borderMuted, true: colors.primary }}
                thumbColor={isDark ? colors.primaryText : colors.surface}
                ios_backgroundColor={colors.borderMuted}
              />
            </View>

            <Pressable style={styles.logoutBtn} onPress={onLogout}>
              <Ionicons name="log-out-outline" size={20} color={colors.text} />
              <Text style={styles.logoutText}>Sign out</Text>
            </Pressable>
          </View>
        </View>

        <Pressable style={styles.backdrop} onPress={onClose} />
      </View>
    </Modal>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    overlay: {
      flex: 1,
      flexDirection: 'row',
    },
    backdrop: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.35)',
    },
    panel: {
      width: 300,
      backgroundColor: colors.bg,
      paddingHorizontal: 18,
    },
    panelHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 22,
    },
    brand: {
      fontFamily: fonts.bold,
      fontSize: 30,
      color: colors.text,
      letterSpacing: 2,
      textTransform: 'uppercase',
      lineHeight: 34,
    },
    closeBtn: {
      width: 36,
      height: 36,
      alignItems: 'center',
      justifyContent: 'center',
    },
    profileCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 12,
      marginBottom: 20,
    },
    avatar: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarText: {
      fontFamily: fonts.bold,
      fontSize: 16,
      color: colors.primaryText,
    },
    profileMeta: {
      flex: 1,
    },
    profileName: {
      fontFamily: fonts.semiBold,
      fontSize: 15,
      color: colors.text,
      marginBottom: 2,
    },
    profileEmail: {
      fontFamily: fonts.regular,
      fontSize: 12,
      color: colors.textMuted,
    },
    nav: {
      gap: 4,
      flex: 1,
    },
    link: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      paddingVertical: 14,
      paddingHorizontal: 12,
      borderRadius: 14,
    },
    linkActive: {
      backgroundColor: colors.bgMuted,
    },
    linkText: {
      fontFamily: fonts.medium,
      fontSize: 15,
      letterSpacing: 0.2,
    },
    linkTextActive: {
      fontFamily: fonts.semiBold,
    },
    footer: {
      marginTop: 'auto',
      paddingTop: 16,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.borderSoft,
    },
    themeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 10,
      paddingHorizontal: 12,
      marginBottom: 4,
    },
    themeLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    themeLabel: {
      fontFamily: fonts.medium,
      fontSize: 15,
      color: colors.text,
    },
    logoutBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 14,
      paddingHorizontal: 12,
    },
    logoutText: {
      fontFamily: fonts.semiBold,
      fontSize: 14,
      color: colors.text,
      letterSpacing: 0.4,
      textTransform: 'uppercase',
    },
  });
}
