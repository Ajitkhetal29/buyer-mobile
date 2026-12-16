import { useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import createAuthStyles from './auth.style';
import GoogleLoginForm from '../components/googleLoginForm';
import { login, register } from '../api/auth';
import { useThemeStore } from '../state/theme';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function mapServerError(message, isSignUp) {
  const msg = (message || '').toLowerCase();

  if (msg.includes('already exists')) {
    return {
      email: 'An account with this email already exists',
      form: undefined,
    };
  }
  if (msg.includes('invalid email or password')) {
    return { form: 'Email or password is incorrect' };
  }
  if (msg.includes('google sign-in') || msg.includes('uses google')) {
    return { form: 'This account uses Google sign-in. Continue with Google.' };
  }
  if (msg.includes('inactive')) {
    return { form: 'This account is inactive. Contact support.' };
  }
  if (msg.includes('all fields are required')) {
    return { form: isSignUp ? 'Please fill in all fields' : 'Email and password are required' };
  }
  if (msg.includes('network') || msg.includes('failed to fetch')) {
    return { form: 'Network error. Check your connection and try again.' };
  }

  return { form: message || 'Something went wrong. Please try again.' };
}

export default function Auth() {
  const { mode } = useLocalSearchParams();
  const colors = useThemeStore((s) => s.colors);
  const styles = useMemo(() => createAuthStyles(colors), [colors]);
  const [isSignUp, setIsSignUp] = useState(mode === 'signup');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const clearField = (field) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const switchMode = () => {
    setIsSignUp((v) => !v);
    setConfirm('');
    setShowPassword(false);
    setShowConfirm(false);
    setErrors({});
  };

  const switchToSignIn = () => {
    setIsSignUp(false);
    setConfirm('');
    setShowPassword(false);
    setShowConfirm(false);
    setErrors({});
  };

  const validate = () => {
    const next = {};
    const trimmedEmail = email.trim();
    const trimmedName = name.trim();

    if (isSignUp && !trimmedName) {
      next.name = 'Name is required';
    }

    if (!trimmedEmail) {
      next.email = 'Email is required';
    } else if (!EMAIL_RE.test(trimmedEmail)) {
      next.email = 'Enter a valid email address';
    }

    if (!password) {
      next.password = 'Password is required';
    } else if (isSignUp && password.length < 4) {
      next.password = 'Password must be at least 4 characters';
    }

    if (isSignUp) {
      if (!confirm) {
        next.confirm = 'Confirm your password';
      } else if (password !== confirm) {
        next.confirm = 'Passwords do not match';
      }
    }

    return next;
  };

  const onSubmit = async () => {
    const fieldErrors = validate();
    if (Object.keys(fieldErrors).length) {
      setErrors(fieldErrors);
      return;
    }

    try {
      setLoading(true);
      setErrors({});

      const data = isSignUp
        ? await register(name.trim(), email.trim(), password)
        : await login(email.trim(), password);

      if (!data.success || !data.token) {
        setErrors(mapServerError(data.message || '', isSignUp));
        return;
      }

      console.log('login/register success going to home page ');
      router.replace('/home');
    } catch (err) {
      setErrors(mapServerError(err?.message || '', isSignUp));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <Text style={styles.brand}>Shopzo</Text>
          <Text style={styles.title}>{isSignUp ? 'Create account' : 'Sign in'}</Text>
          <Text style={styles.subtitle}>
            {isSignUp ? 'Join Shopzo to start shopping' : 'Welcome back. Sign in to continue.'}
          </Text>

          {isSignUp && (
            <View style={styles.field}>
              <TextInput
                style={[styles.input, errors.name && styles.inputError]}
                value={name}
                onChangeText={(v) => {
                  setName(v);
                  clearField('name');
                }}
                placeholder="Full name"
                placeholderTextColor={colors.textMuted}
                autoCapitalize="words"
                returnKeyType="next"
              />
              {!!errors.name && <Text style={styles.fieldError}>{errors.name}</Text>}
            </View>
          )}

          <View style={styles.field}>
            <TextInput
              style={[styles.input, errors.email && styles.inputError]}
              value={email}
              onChangeText={(v) => {
                setEmail(v);
                clearField('email');
              }}
              placeholder="Email address"
              placeholderTextColor={colors.textMuted}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="next"
            />
            {!!errors.email && (
              <View style={styles.fieldErrorRow}>
                <Text style={[styles.fieldError, styles.fieldErrorInRow]}>
                  {errors.email}
                </Text>
                {errors.email.toLowerCase().includes('already exists') && (
                  <Pressable onPress={switchToSignIn} hitSlop={8}>
                    <Text style={styles.inlineLink}>Sign in</Text>
                  </Pressable>
                )}
              </View>
            )}
          </View>

          <View style={styles.field}>
            <View style={[styles.inputWrap, errors.password && styles.inputError]}>
              <TextInput
                style={styles.inputWithToggle}
                value={password}
                onChangeText={(v) => {
                  setPassword(v);
                  clearField('password');
                  if (errors.confirm) clearField('confirm');
                }}
                placeholder="Password"
                placeholderTextColor={colors.textMuted}
                secureTextEntry={!showPassword}
                returnKeyType={isSignUp ? 'next' : 'done'}
                onSubmitEditing={isSignUp ? undefined : onSubmit}
              />
              <Pressable
                style={styles.visibilityBtn}
                onPress={() => setShowPassword((v) => !v)}
                hitSlop={8}
                accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
              >
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={22}
                  color={colors.textMuted}
                />
              </Pressable>
            </View>
            {!!errors.password && <Text style={styles.fieldError}>{errors.password}</Text>}
          </View>

          {isSignUp && (
            <View style={styles.field}>
              <View style={[styles.inputWrap, errors.confirm && styles.inputError]}>
                <TextInput
                  style={styles.inputWithToggle}
                  value={confirm}
                  onChangeText={(v) => {
                    setConfirm(v);
                    clearField('confirm');
                  }}
                  placeholder="Confirm password"
                  placeholderTextColor={colors.textMuted}
                  secureTextEntry={!showConfirm}
                  returnKeyType="done"
                  onSubmitEditing={onSubmit}
                />
                <Pressable
                  style={styles.visibilityBtn}
                  onPress={() => setShowConfirm((v) => !v)}
                  hitSlop={8}
                  accessibilityLabel={showConfirm ? 'Hide password' : 'Show password'}
                >
                  <Ionicons
                    name={showConfirm ? 'eye-off-outline' : 'eye-outline'}
                    size={22}
                    color={colors.textMuted}
                  />
                </Pressable>
              </View>
              {!!errors.confirm && <Text style={styles.fieldError}>{errors.confirm}</Text>}
            </View>
          )}

          {!!errors.form && (
            <View style={styles.formErrorBanner}>
              <Text style={styles.formErrorText}>{errors.form}</Text>
            </View>
          )}

          <Pressable
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={onSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={loading ? colors.textMuted : colors.primaryText} />
            ) : (
              <Text style={[styles.buttonText, loading && styles.buttonTextDisabled]}>
                {isSignUp ? 'Join us' : 'Sign in'}
              </Text>
            )}
          </Pressable>

          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          <GoogleLoginForm
            onError={(message) => {
              if (!message) {
                clearField('form');
                return;
              }
              setErrors((prev) => ({ ...prev, form: message }));
            }}
          />

          <View style={styles.switchRow}>
            <Text style={styles.switchText}>
              {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
            </Text>
            <Pressable onPress={switchMode} hitSlop={8}>
              <Text style={styles.switchLink}>
                {isSignUp ? 'Sign in' : 'Register'}
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
