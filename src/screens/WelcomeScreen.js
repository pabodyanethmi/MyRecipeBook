
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
} from 'react-native';

export default function WelcomeScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <Text style={styles.emoji}>🍲</Text>

      <Text style={styles.title}>My Recipe Book</Text>

      <Text style={styles.subtitle}>
        Your personal collection of delicious recipes.
      </Text>

      <Text style={styles.heading}>Cook. Save. Enjoy.</Text>

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate('Login')}
      >
        <Text style={styles.buttonText}>Get Started</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAF8',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 25,
  },
  emoji: {
    fontSize: 85,
    marginBottom: 25,
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#2E7D5B',
  },
  subtitle: {
    fontSize: 15,
    color: '#777',
    textAlign: 'center',
    marginTop: 12,
  },
  heading: {
    fontSize: 24,
    fontWeight: '600',
    color: '#333',
    marginTop: 45,
    marginBottom: 30,
  },
  button: {
    backgroundColor: '#2E7D5B',
    paddingVertical: 16,
    paddingHorizontal: 65,
    borderRadius: 12,
  },
  buttonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: 'bold',
  },
});
