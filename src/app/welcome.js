import { View, Text, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts } from '../theme/typography';

export default function Welcome() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.screen, { paddingTop: insets.top, paddingBottom: insets.bottom + 28 }]}>
      <View style={styles.center}>
        <Text style={styles.quote}>Shop bold.</Text>
        <Text style={styles.subtitle}>Premium shopping, made simple.</Text>
      </View>

      <View style={styles.actions}>
        <Pressable
          style={styles.primaryBtn}
          onPress={() => router.push({ pathname: '/auth', params: { mode: 'signup' } })}
        >
          <Text style={styles.primaryText}>Get started</Text>
        </Pressable>

        <Pressable
          style={styles.secondaryBtn}
          onPress={() => router.push({ pathname: '/auth', params: { mode: 'signin' } })}
        >
          <Text style={styles.secondaryText}>I already have an account</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#000000',
    paddingHorizontal: 28,
    justifyContent: 'space-between',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quote: {
    fontFamily: fonts.bold,
    fontSize: 42,
    color: '#FFFFFF',
    letterSpacing: 1,
    textTransform: 'uppercase',
    textAlign: 'center',
    lineHeight: 48,
  },
  subtitle: {
    fontFamily: fonts.medium,
    marginTop: 14,
    fontSize: 12,
    color: '#FFFFFF',
    letterSpacing: 2,
    textTransform: 'uppercase',
    textAlign: 'center',
    opacity: 0.7,
  },
  actions: {
    gap: 12,
  },
  primaryBtn: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 18,
    alignItems: 'center',
    borderRadius: 2,
  },
  primaryText: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: '#000000',
    letterSpacing: 1.6,
    textTransform: 'uppercase',
  },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: '#FFFFFF',
    paddingVertical: 18,
    alignItems: 'center',
    borderRadius: 2,
    backgroundColor: 'transparent',
  },
  secondaryText: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: '#FFFFFF',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
});
