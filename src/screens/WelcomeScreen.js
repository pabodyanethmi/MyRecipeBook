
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
      <StatusBar
        backgroundColor="#F8FAF8"
        barStyle="dark-content"
      />

      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Text style={styles.emoji}>🍲</Text>
        </View>

        <Text style={styles.title}>My Recipe Book</Text>

        <Text style={styles.subtitle}>
          Your personal collection of delicious recipes.
        </Text>

        <Text style={styles.heading}>Cook. Save. Enjoy.</Text>

        <Text style={styles.description}>
          Keep your favourite recipes in one place
          and make every meal special.
        </Text>
      </View>

      <TouchableOpacity
        style={styles.button}
        activeOpacity={0.8}
        onPress={() => navigation.navigate('Login')}
      >
        <Text style={styles.buttonText}>Get Started</Text>
        <Text style={styles.arrow}> →</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAF8',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 25,
    paddingVertical: 60,
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 145,
    height: 145,
    borderRadius: 75,
    backgroundColor: '#E5F2EA',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 30,
  },
  emoji: {
    fontSize: 75,
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#2E7D5B',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    color: '#777',
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 23,
  },
  heading: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 45,
  },
  description: {
    fontSize: 14,
    color: '#777',
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 22,
    paddingHorizontal: 15,
  },
  button: {
    width: '100%',
    backgroundColor: '#2E7D5B',
    paddingVertical: 17,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: 'bold',
  },
  arrow: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
});
