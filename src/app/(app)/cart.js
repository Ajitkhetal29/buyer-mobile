import { View, Text } from 'react-native';
import styles from './home.style';

export default function Cart() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Cart</Text>
      <Text style={styles.subtitle}>Your bag is empty</Text>
    </View>
  );
}
