import { useEffect } from 'react';
import { View, Text } from 'react-native';
import { router } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import styles from './splash.style';

export default function Splash() {
  useEffect(() => {
    SplashScreen.hideAsync();

    // Later: fetch user profile / check auth here
    const timer = setTimeout(() => {
      router.replace('/auth');
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Shopzo</Text>
    </View>
  );
}
