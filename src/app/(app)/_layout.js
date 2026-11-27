import { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Stack } from 'expo-router';
import Header from '../../components/header';
import Footer from '../../components/footer';
import Drawer from '../../components/drawer';
import colors from '../../theme/colors';

export default function AppLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <View style={styles.root}>
      <Header onMenu={() => setDrawerOpen(true)} />
      <View style={styles.body}>
        <Stack screenOptions={{ headerShown: false }} />
      </View>
      <Footer />
      <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  body: {
    flex: 1,
  },
});
