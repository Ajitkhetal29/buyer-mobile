import { View, Text, Button } from 'react-native';
import styles from './home.style';
import { logout } from '../../api/auth';
import { useAuthStore } from '../../state/auth';

export default function Profile() {
  const user = useAuthStore((state) => state.user);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Profile</Text>
      {!!user?.name && <Text style={styles.subtitle}>{user.name}</Text>}
      {!!user?.email && <Text style={styles.subtitle}>{user.email}</Text>}
      <Button title="Logout" onPress={logout} />
    </View>
  );
}
