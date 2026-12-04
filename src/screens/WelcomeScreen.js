
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  SafeAreaView,
} from 'react-native';

const COLORS = {
  primary: '#52796F',
  dark: '#354F52',
  background: '#F8F7F2',
  text: '#283D3B',
  secondaryText: '#82918A',
  lightGreen: '#E8EFE8',
  white: '#FFFFFF',
};

export default function WelcomeScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        backgroundColor={COLORS.background}
        barStyle="dark-content"
      />

      {/* Top Branding */}
      <View style={styles.topSection}>
        <View style={styles.brandIcon}>
          <Text style={styles.emoji}>🍲</Text>
        </View>

        <Text style={styles.brandName}>
          MY RECIPE BOOK
        </Text>
      </View>

      {/* Main Content */}
      <View style={styles.content}>

        <View style={styles.heroContainer}>
          <View style={styles.decorCircleOne} />
          <View style={styles.decorCircleTwo} />

          <View style={styles.heroIconContainer}>
            <Text style={styles.heroEmoji}>🥗</Text>
          </View>

          <View style={styles.smallBadge}>
            <Text style={styles.badgeText}>♥</Text>
          </View>
        </View>

        <Text style={styles.title}>
          My Recipe Book
        </Text>

        <Text style={styles.subtitle}>
          Your personal collection of delicious recipes.
        </Text>

        <View style={styles.divider} />

        <Text style={styles.heading}>
          Cook. Save. Enjoy.
        </Text>

        <Text style={styles.description}>
          Keep your favourite recipes in one beautiful place
          and make every meal a special memory.
        </Text>

        {/* Feature Highlights */}
        <View style={styles.features}>
          <View style={styles.featureItem}>
            <Text style={styles.featureIcon}>♡</Text>
            <Text style={styles.featureText}>Save Recipes</Text>
          </View>

          <View style={styles.featureItem}>
            <Text style={styles.featureIcon}>✦</Text>
            <Text style={styles.featureText}>Stay Inspired</Text>
          </View>
        </View>
      </View>

      {/* Bottom Section */}
      <View style={styles.bottomSection}>
        <TouchableOpacity
          style={styles.button}
          activeOpacity={0.85}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.buttonText}>
            Get Started
          </Text>

          <Text style={styles.arrow}>
            →
          </Text>
        </TouchableOpacity>

        <Text style={styles.footerText}>
          Made for your love of cooking.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: 25,
    paddingTop: 15,
    paddingBottom: 20,
    justifyContent: 'space-between',
  },

  topSection: {
    alignItems: 'center',
    paddingTop: 12,
  },

  brandIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: COLORS.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 9,
  },

  emoji: {
    fontSize: 27,
  },

  brandName: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2.5,
    color: COLORS.primary,
  },

  content: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },

  heroContainer: {
    width: 225,
    height: 205,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 25,
  },

  decorCircleOne: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: '#E8EFE8',
  },

  decorCircleTwo: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: '#DCE8DD',
  },

  heroIconContainer: {
    width: 125,
    height: 125,
    borderRadius: 40,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
    shadowColor: COLORS.dark,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
  },

  heroEmoji: {
    fontSize: 72,
  },

  smallBadge: {
    position: 'absolute',
    right: 28,
    bottom: 22,
    width: 39,
    height: 39,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: COLORS.background,
  },

  badgeText: {
    color: COLORS.white,
    fontSize: 19,
  },

  title: {
    fontSize: 31,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'center',
    letterSpacing: -0.8,
  },

  subtitle: {
    fontSize: 14,
    color: COLORS.secondaryText,
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 22,
    paddingHorizontal: 8,
  },

  divider: {
    width: 42,
    height: 3,
    backgroundColor: COLORS.primary,
    borderRadius: 5,
    marginTop: 27,
    marginBottom: 22,
  },

  heading: {
    fontSize: 23,
    fontWeight: '800',
    color: COLORS.dark,
    textAlign: 'center',
  },

  description: {
    fontSize: 13,
    color: COLORS.secondaryText,
    textAlign: 'center',
    marginTop: 11,
    lineHeight: 22,
    paddingHorizontal: 12,
  },

  features: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 27,
    gap: 12,
  },

  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.lightGreen,
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 20,
  },

  featureIcon: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: '800',
    marginRight: 6,
  },

  featureText: {
    color: COLORS.dark,
    fontSize: 11,
    fontWeight: '700',
  },

  bottomSection: {
    width: '100%',
  },

  button: {
    width: '100%',
    backgroundColor: COLORS.primary,
    paddingVertical: 18,
    paddingHorizontal: 22,
    borderRadius: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: COLORS.dark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.13,
    shadowRadius: 7,
  },

  buttonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '800',
  },

  arrow: {
    color: COLORS.white,
    fontSize: 21,
    fontWeight: '700',
    marginLeft: 10,
  },

  footerText: {
    color: COLORS.secondaryText,
    fontSize: 11,
    textAlign: 'center',
    marginTop: 17,
  },
});
