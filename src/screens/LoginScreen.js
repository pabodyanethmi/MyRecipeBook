
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  StatusBar,
  ScrollView,
} from 'react-native';

import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../services/firebaseConfig';

const COLORS = {
  primary: '#52796F',
  dark: '#354F52',
  background: '#F8F7F2',
  white: '#FFFFFF',
  text: '#283D3B',
  secondaryText: '#82918A',
  border: '#E5E8E0',
  lightGreen: '#E8EFE8',
};

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Error', 'Please enter email and password.');
      return;
    }

    try {
      setLoading(true);

      await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

    } catch (error) {
      console.log('Login Error:', error.code, error.message);
      Alert.alert('Login Failed', 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={COLORS.background}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <Text style={styles.emoji}>🍲</Text>
          </View>

          <Text style={styles.eyebrow}>
            MY RECIPE BOOK
          </Text>

          <Text style={styles.title}>
            Welcome Back!
          </Text>

          <Text style={styles.subtitle}>
            Your favourite recipes are waiting for you.
          </Text>
        </View>

        {/* Login Form */}
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>
            Sign In
          </Text>

          <Text style={styles.formSubtitle}>
            Enter your details to access your recipe book.
          </Text>

          {/* Email */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Email Address
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Enter your email"
              placeholderTextColor="#A7B0A9"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!loading}
            />
          </View>

          {/* Password */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Password
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Enter your password"
              placeholderTextColor="#A7B0A9"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
              editable={!loading}
            />
          </View>

          {/* Login Button */}
          <TouchableOpacity
            style={[
              styles.button,
              loading && styles.disabledButton,
            ]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <>
                <Text style={styles.buttonText}>
                  Login to My Recipe Book
                </Text>

                <Text style={styles.buttonArrow}>
                  →
                </Text>
              </>
            )}
          </TouchableOpacity>

          {/* Register Link */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Don't have an account?
            </Text>

            <TouchableOpacity
              onPress={() => navigation.navigate('Register')}
              disabled={loading}
            >
              <Text style={styles.link}>
                {' '}Register
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.bottomText}>
          Every great meal starts with a recipe.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 22,
    paddingTop: 35,
    paddingBottom: 35,
  },

  header: {
    alignItems: 'center',
    marginBottom: 30,
  },

  iconContainer: {
    width: 90,
    height: 90,
    borderRadius: 30,
    backgroundColor: COLORS.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 19,
  },

  emoji: {
    fontSize: 49,
  },

  eyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2.5,
    color: COLORS.primary,
    marginBottom: 9,
  },

  title: {
    fontSize: 30,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.6,
  },

  subtitle: {
    fontSize: 13,
    color: COLORS.secondaryText,
    marginTop: 9,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 10,
  },

  formCard: {
    width: '100%',
    backgroundColor: COLORS.white,
    borderRadius: 22,
    padding: 21,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  formTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: COLORS.text,
  },

  formSubtitle: {
    fontSize: 12,
    color: COLORS.secondaryText,
    marginTop: 6,
    marginBottom: 25,
    lineHeight: 18,
  },

  inputGroup: {
    marginBottom: 21,
  },

  label: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 9,
  },

  input: {
    backgroundColor: '#FAFBF8',
    paddingHorizontal: 15,
    paddingVertical: 15,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
    fontSize: 14,
    color: COLORS.text,
  },

  button: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 15,
    paddingVertical: 18,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 5,
    elevation: 3,
    shadowColor: COLORS.dark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 7,
  },

  disabledButton: {
    opacity: 0.7,
  },

  buttonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '800',
  },

  buttonArrow: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: '600',
    marginLeft: 9,
  },

  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 27,
  },

  footerText: {
    color: COLORS.secondaryText,
    fontSize: 13,
  },

  link: {
    color: COLORS.primary,
    fontWeight: '800',
    fontSize: 13,
  },

  bottomText: {
    color: COLORS.secondaryText,
    fontSize: 11,
    textAlign: 'center',
    marginTop: 26,
  },
});
