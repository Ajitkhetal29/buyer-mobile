import { useMemo, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Stack, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Header from '../../components/header';
import Footer from '../../components/footer';
import Drawer from '../../components/drawer';
import { useThemeStore } from '../../state/theme';
import { useUiStore } from '../../state/ui';

export default function AppLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const colors = useThemeStore((s) => s.colors);
  const mode = useThemeStore((s) => s.mode);
  const pathname = usePathname();
  const hideHeader = pathname === '/productDetails';
  const hideFooter = useUiStore((s) => s.hideFooter);
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.root}>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      {!hideHeader && <Header onMenu={() => setDrawerOpen(true)} />}
      <View style={[styles.body, hideFooter && styles.bodyFull]}>
        <Stack screenOptions={{ headerShown: false }} />
      </View>
      {!hideFooter && <Footer />}
      <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </View>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: colors.bg,
    },
    body: {
      flex: 1,
      paddingBottom: 96,
    },
    bodyFull: {
      paddingBottom: 0,
    },
  });
}
