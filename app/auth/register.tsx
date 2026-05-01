import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '../../hooks/useTheme';
import { authApi } from '../../lib/auth';
import { useAuthStore } from '../../store/useAuthStore';
import { syncWishesWithServer } from '../../lib/wishes';
import { fonts, typeScale } from '../../tokens/typography';

export default function RegisterScreen() {
  const theme = useTheme();
  const setToken = useAuthStore((s) => s.setToken);
  const setUser = useAuthStore((s) => s.setUser);
  const setGuest = useAuthStore((s) => s.setGuest);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async () => {
    if (!name || !email || !password) return;
    setLoading(true);
    setError('');
    try {
      const res = await authApi.register({ name, email, password });
      if (res.success && res.data?.authorization) {
        setToken(res.data.authorization.token);
        setUser(res.data.user);
        setGuest(false);
        // Registration sync: send ALL local (guest) wishes to seed the new account.
        await syncWishesWithServer(true);
        router.dismissAll();
        router.replace('/(tabs)/main');
      } else {
        setError(res.message || 'Registration failed');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: theme.bg }]}
    >
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.ink }]}>Create account</Text>
          <Text style={[styles.subtitle, { color: theme.inkSoft }]}>Never lose your bucket.</Text>
        </View>

        {!!error && <Text style={styles.error}>{error}</Text>}

        <View style={styles.form}>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Full name"
            placeholderTextColor={theme.inkFaint}
            style={[
              styles.input,
              { borderColor: theme.hairline, color: theme.ink, backgroundColor: theme.surface },
            ]}
          />
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="Email address"
            placeholderTextColor={theme.inkFaint}
            autoCapitalize="none"
            keyboardType="email-address"
            style={[
              styles.input,
              { borderColor: theme.hairline, color: theme.ink, backgroundColor: theme.surface },
            ]}
          />
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Password"
            placeholderTextColor={theme.inkFaint}
            secureTextEntry
            style={[
              styles.input,
              { borderColor: theme.hairline, color: theme.ink, backgroundColor: theme.surface },
            ]}
          />

          <Pressable
            style={({ pressed }) => [
              styles.btn,
              { backgroundColor: theme.accent, transform: [{ scale: pressed ? 0.98 : 1 }] },
            ]}
            onPress={handleRegister}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#1A1A1A" />
            ) : (
              <Text style={[styles.btnText, { color: '#1A1A1A' }]}>Sign up</Text>
            )}
          </Pressable>
        </View>

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: theme.inkSoft }]}>
            Already have an account?{' '}
          </Text>
          <Pressable onPress={() => router.replace('/auth/login')}>
            <Text style={[styles.footerLink, { color: theme.ink }]}>Sign in</Text>
          </Pressable>
        </View>

        <Pressable onPress={() => router.back()} style={{ marginTop: 20 }}>
          <Text style={[styles.footerLink, { color: theme.inkSoft }]}>Cancel</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 28,
    justifyContent: 'center',
  },
  header: {
    marginBottom: 32,
  },
  title: {
    fontFamily: fonts.bodyMed,
    fontSize: typeScale.displayM.fontSize,
    letterSpacing: typeScale.displayM.letterSpacing,
    marginBottom: 8,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 16,
  },
  error: {
    color: '#D7263D',
    fontFamily: fonts.body,
    marginBottom: 16,
  },
  form: {
    gap: 16,
  },
  input: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderRadius: 12,
    fontFamily: fonts.body,
    fontSize: 16,
  },
  btn: {
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  btnText: {
    fontFamily: fonts.bodyMed,
    fontSize: 16,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 32,
  },
  footerText: {
    fontFamily: fonts.body,
    fontSize: 15,
  },
  footerLink: {
    fontFamily: fonts.bodyMed,
    fontSize: 15,
    textAlign: 'center',
  },
});
