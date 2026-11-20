import { View, Text } from 'react-native';
import styles from './home.style';

export default function Home() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Home</Text>
      <Text style={styles.subtitle}>Welcome to Shopzo</Text>
    </View>
  );
}
