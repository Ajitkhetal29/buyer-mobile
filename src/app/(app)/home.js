import { useMemo } from 'react';
import { View, Text } from 'react-native';
import createHomeStyles from './home.style';
import { useAuthStore } from '../../state/auth';
import { useThemeStore } from '../../state/theme';

export default function Home() {
  const user = useAuthStore((state) => state.user);
  const colors = useThemeStore((s) => s.colors);
  const styles = useMemo(() => createHomeStyles(colors), [colors]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Home</Text>
      <Text style={styles.subtitle}>Welcome to Shopzo</Text>
      {!!user?.name && <Text style={styles.subtitle}>{user.name}</Text>}
    </View>
  );
}
