import { useState } from 'react';
import { View, Text, TextInput, Pressable } from 'react-native';
import styles from './auth.style';

export default function Auth() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const onSubmit = () => {
    // Later: call /auth/buyer/login or /auth/buyer/register
    if (isSignUp) {
      console.log('register', { name, email, password });
    } else {
      console.log('login', { email, password });
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.brand}>Shopzo</Text>
      <Text style={styles.subtitle}>
        {isSignUp ? 'Create your buyer account' : 'Sign in to continue'}
      </Text>

      {isSignUp && (
        <>
          <Text style={styles.label}>Name</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Your name"
            autoCapitalize="words"
          />
        </>
      )}

      <Text style={styles.label}>Email</Text>
      <TextInput
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        placeholder="you@email.com"
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <Text style={styles.label}>Password</Text>
      <TextInput
        style={styles.input}
        value={password}
        onChangeText={setPassword}
        placeholder="Enter password"
        secureTextEntry
      />

      <Pressable style={styles.button} onPress={onSubmit}>
        <Text style={styles.buttonText}>
          {isSignUp ? 'Create account' : 'Sign in'}
        </Text>
      </Pressable>

      <View style={styles.switchRow}>
        <Text style={styles.switchText}>
          {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
        </Text>
        <Pressable onPress={() => setIsSignUp(!isSignUp)}>
          <Text style={styles.switchLink}>
            {isSignUp ? 'Sign in' : 'Sign up'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
