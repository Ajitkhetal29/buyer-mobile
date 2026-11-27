import { View, Text } from 'react-native';
import styles from './home.style';

export default function Shop() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Shop</Text>
      <Text style={styles.subtitle}>Shop for your favorite products</Text>
    </View>
  );
}
