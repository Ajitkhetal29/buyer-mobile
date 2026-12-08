import { useMemo, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Header from '../../components/header';
import Footer from '../../components/footer';
import Drawer from '../../components/drawer';
import { useThemeStore } from '../../state/theme';

export default function AppLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const colors = useThemeStore((s) => s.colors);
  const mode = useThemeStore((s) => s.mode);
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.root}>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      <Header onMenu={() => setDrawerOpen(true)} />
      <View style={styles.body}>
        <Stack screenOptions={{ headerShown: false }} />
      </View>
      <Footer />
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
      // Leave room for floating footer (bar + margins + safe area)
      paddingBottom: 96,
    },
  });
}
