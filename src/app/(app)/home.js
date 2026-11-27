import { View, Text } from 'react-native';
import styles from './home.style';
import { useAuthStore } from '../../state/auth';

export default function Home() {
  const user = useAuthStore((state) => state.user);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Home</Text>
      <Text style={styles.subtitle}>Welcome to Shopzo</Text>
      {!!user?.name && <Text style={styles.subtitle}>{user.name}</Text>}
    </View>
  );
}
