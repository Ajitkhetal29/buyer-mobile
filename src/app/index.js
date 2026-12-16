import { useEffect } from 'react';
import { View, Text } from 'react-native';
import { router } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import styles from './splash.style';
import { useAuthStore } from '../state/auth';
import { getMe } from '../api/auth';

export default function Splash() {
  useEffect(() => {
    let cancelled = false;

    const boot = async () => {
      SplashScreen.hideAsync();
      await useAuthStore.getState().hydrate();

      const token = useAuthStore.getState().token;
      if (!token) {
        if (!cancelled) router.replace('/welcome');
        return;
      }

      const data = await getMe();
      if (cancelled) return;

      if (data.success && data.user) {
        router.replace('/home');
      } else if (data.status === 401 || data.status === 403) {
        await useAuthStore.getState().logout();
        router.replace('/welcome');
      } else {
        // Keep a saved session if validation failed due to network/server trouble.
        console.warn('Session validation unavailable:', data.message || data.status);
        router.replace('/home');
      }
    };

    boot();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Shopzo</Text>
    </View>
  );
}
