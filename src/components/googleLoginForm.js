import { useMemo, useState } from 'react';
import { Pressable, Text, ActivityIndicator, Platform, StyleSheet } from 'react-native';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { router } from 'expo-router';
import { loginWithGoogle } from '../api/auth';
import { GOOGLE_WEB_CLIENT_ID, GOOGLE_IOS_CLIENT_ID } from '../constants/constant';
import { useThemeStore } from '../state/theme';
import { fonts } from '../theme/typography';

// Expo Go has no native Google Sign-In module
const isExpoGo =
  Constants.executionEnvironment === ExecutionEnvironment.StoreClient ||
  Constants.appOwnership === 'expo';

export default function GoogleLoginForm({ onError }) {
  const [loading, setLoading] = useState(false);
  const colors = useThemeStore((s) => s.colors);
  const styles = useMemo(() => createStyles(colors), [colors]);

  const onPress = async () => {
    if (isExpoGo) {
      onError?.(
        'Google Sign-In needs a dev build. Stop Expo Go and run: npx expo run:android'
      );
      return;
    }

    try {
      setLoading(true);
      onError?.('');

      let GoogleSignin;
      try {
        GoogleSignin = require('@react-native-google-signin/google-signin').GoogleSignin;
      } catch {
        onError?.(
          'Google Sign-In native module missing. Run: npx expo run:android'
        );
        return;
      }

      GoogleSignin.configure({
        webClientId: GOOGLE_WEB_CLIENT_ID,
        iosClientId: GOOGLE_IOS_CLIENT_ID,
      });

      if (Platform.OS === 'android') {
        await GoogleSignin.hasPlayServices();
      }

      const result = await GoogleSignin.signIn();
      if (result.type !== 'success' || !result.data?.idToken) {
        if (result.type === 'cancelled') return;
        throw new Error('No Google idToken');
      }

      const data = await loginWithGoogle(result.data.idToken);
      if (!data.success || !data.token) {
        throw new Error(data.message || 'Google login failed');
      }

      router.replace('/home');
    } catch (error) {
      const message = error?.message || 'Google login failed';
      if (message.includes('RNGoogleSignin') || message.includes('TurboModuleRegistry')) {
        onError?.('Google Sign-In needs a dev build. Run: npx expo run:android');
        return;
      }
      onError?.(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Pressable style={styles.button} onPress={onPress} disabled={loading}>
      {loading ? (
        <ActivityIndicator color={colors.text} />
      ) : (
        <Text style={styles.text}>Continue with Google</Text>
      )}
    </Pressable>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    button: {
      borderWidth: 1,
      borderColor: colors.borderMuted,
      borderRadius: 2,
      paddingVertical: 17,
      alignItems: 'center',
      marginTop: 12,
      backgroundColor: colors.surface,
    },
    text: {
      fontFamily: fonts.bold,
      color: colors.text,
      fontSize: 13,
      letterSpacing: 1.4,
      textTransform: 'uppercase',
    },
  });
}
