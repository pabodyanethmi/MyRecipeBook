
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

import {
  createUserWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth';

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

export default function RegisterScreen({ navigation }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (
      !name.trim() ||
      !email.trim() ||
      !password ||
      !confirmPassword
    ) {
      Alert.alert('Error', 'Please fill all fields.');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match.');
      return;
    }

    if (password.length < 6) {
      Alert.alert(
        'Error',
        'Password must contain at least 6 characters.'
      );
      return;
    }

    try {
      setLoading(true);

      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      await updateProfile(userCredential.user, {
        displayName: name.trim(),
      });

      Alert.alert(
        'Success',
        'Account created successfully!'
      );

    } catch (error) {
      console.log('Registration Error:', error.code, error.message);
      Alert.alert('Registration Failed', error.message);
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
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContainer}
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
            Create Account
          </Text>

          <Text style={styles.subtitle}>
            Start your own collection of delicious recipes.
          </Text>
        </View>

        {/* Registration Form */}
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>
            Join Our Kitchen
          </Text>

          <Text style={styles.formSubtitle}>
            Enter your details to get started.
          </Text>

          {/* Full Name */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Full Name</Text>

            <TextInput
              style={styles.input}
              placeholder="Enter your full name"
              placeholderTextColor="#A7B0A9"
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
              editable={!loading}
            />
          </View>

          {/* Email */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email Address</Text>

            <TextInput
              style={styles.input}
              placeholder="Enter your email address"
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
            <Text style={styles.label}>Password</Text>

            <TextInput
              style={styles.input}
              placeholder="Create a password"
              placeholderTextColor="#A7B0A9"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
              editable={!loading}
            />

            <Text style={styles.fieldHint}>
              Password must contain at least 6 characters.
            </Text>
          </View>

          {/* Confirm Password */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Confirm Password</Text>

            <TextInput
              style={styles.input}
              placeholder="Re-enter your password"
              placeholderTextColor="#A7B0A9"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry
              autoCapitalize="none"
              editable={!loading}
            />
          </View>

          {/* Register Button */}
          <TouchableOpacity
            style={[
              styles.button,
              loading && styles.disabledButton,
            ]}
            onPress={handleRegister}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <>
                <Text style={styles.buttonText}>
                  Create My Account
                </Text>
                <Text style={styles.buttonArrow}>→</Text>
              </>
            )}
          </TouchableOpacity>

          {/* Login Link */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Already have an account?
            </Text>

            <TouchableOpacity
              onPress={() => navigation.navigate('Login')}
              disabled={loading}
            >
              <Text style={styles.link}> Login</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.bottomText}>
          A little place for all your favourite recipes.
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
    marginBottom: 28,
  },

  iconContainer: {
    width: 82,
    height: 82,
    borderRadius: 28,
    backgroundColor: COLORS.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 17,
  },

  emoji: {
    fontSize: 43,
  },

  eyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2.5,
    color: COLORS.primary,
    marginBottom: 9,
  },

  title: {
    fontSize: 29,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.6,
  },

  subtitle: {
    fontSize: 13,
    color: COLORS.secondaryText,
    textAlign: 'center',
    marginTop: 9,
    lineHeight: 20,
    paddingHorizontal: 12,
  },

  formCard: {
    backgroundColor: COLORS.white,
    borderRadius: 22,
    padding: 21,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  formTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
  },

  formSubtitle: {
    fontSize: 12,
    color: COLORS.secondaryText,
    marginTop: 6,
    marginBottom: 24,
  },

  inputGroup: {
    marginBottom: 19,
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
    paddingVertical: 14,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
    fontSize: 14,
    color: COLORS.text,
  },

  fieldHint: {
    fontSize: 11,
    color: COLORS.secondaryText,
    marginTop: 7,
  },

  button: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 18,
    paddingVertical: 17,
    borderRadius: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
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
    fontSize: 15,
    fontWeight: '800',
  },

  buttonArrow: {
    color: COLORS.white,
    fontSize: 20,
    marginLeft: 10,
    fontWeight: '600',
  },

  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 25,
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
    marginTop: 25,
  },
});
