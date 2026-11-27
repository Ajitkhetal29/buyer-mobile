import { View, Text } from 'react-native';
import styles from './home.style';

export default function Orders() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Orders</Text>
      <Text style={styles.subtitle}>No orders yet</Text>
    </View>
  );
}
