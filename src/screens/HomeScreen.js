
import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  Image,
  StatusBar,
} from 'react-native';

import { collection, getDocs } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { useFocusEffect } from '@react-navigation/native';
import { auth, db } from '../services/firebaseConfig';

const COLORS = {
  background: '#F7F8F3',
  white: '#FFFFFF',
  primary: '#315C46',
  primaryDark: '#244735',
  primaryLight: '#E8F0E8',
  accent: '#D9A86C',
  text: '#263A2F',
  secondary: '#7B897E',
  muted: '#A2ADA3',
  border: '#E8ECE5',
  danger: '#C65C5C',
};

export default function HomeScreen({ navigation }) {
  const [search, setSearch] = useState('');
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showFavouritesOnly, setShowFavouritesOnly] = useState(false);

  const [kitchenIngredients, setKitchenIngredients] = useState('');
  const [matchedRecipes, setMatchedRecipes] = useState([]);
  const [showMatches, setShowMatches] = useState(false);

  // Load recipes from Firestore
  const loadRecipes = async () => {
    try {
      const userId = auth.currentUser?.uid;

      if (!userId) {
        setRecipes([]);
        return;
      }

      const recipesRef = collection(db, 'users', userId, 'recipes');
      const snapshot = await getDocs(recipesRef);

      const recipeList = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setRecipes(recipeList);
    } catch (error) {
      console.log('Load Recipes Error:', error);
      Alert.alert('Error', 'Could not load recipes.');
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      loadRecipes();
    }, [])
  );

  // Logout
  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut(auth);
            } catch (error) {
              Alert.alert('Error', 'Could not logout. Please try again.');
            }
          },
        },
      ]
    );
  };

  // Search recipes
  const filteredRecipes = recipes.filter((recipe) =>
    recipe.recipeName?.toLowerCase().includes(search.toLowerCase())
  );

  const displayedRecipes = showFavouritesOnly
    ? filteredRecipes.filter((recipe) => recipe.isFavourite === true)
    : filteredRecipes;

  // Find recipes using kitchen ingredients
  const handleFindRecipes = () => {
    const enteredIngredients = kitchenIngredients
      .toLowerCase()
      .split(/[,\n]+/)
      .map((item) => item.trim())
      .filter((item) => item.length > 0);

    if (enteredIngredients.length === 0) {
      Alert.alert(
        'Enter Ingredients',
        'Please enter at least one ingredient.'
      );
      return;
    }

    const matchingRecipes = recipes.filter((recipe) => {
      const recipeIngredients = (recipe.ingredients || '').toLowerCase();

      return enteredIngredients.some((ingredient) =>
        recipeIngredients.includes(ingredient)
      );
    });

    setMatchedRecipes(matchingRecipes);
    setShowMatches(true);
  };

  // Clear kitchen search
  const clearKitchenSearch = () => {
    setKitchenIngredients('');
    setMatchedRecipes([]);
    setShowMatches(false);
  };

  // Recipe Card
  const renderRecipeCard = (recipe) => (
    <TouchableOpacity
      key={recipe.id}
      style={styles.recipeCard}
      onPress={() => navigation.navigate('RecipeDetails', { recipe })}
      activeOpacity={0.9}
    >
      <View style={styles.recipeImageContainer}>
        {recipe.imageUrl ? (
          <Image
            source={{ uri: recipe.imageUrl }}
            style={styles.recipeImage}
          />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Text style={styles.placeholderEmoji}>🍽️</Text>
          </View>
        )}

        {recipe.isFavourite === true && (
          <View style={styles.favouriteBadge}>
            <Text style={styles.favouriteBadgeText}>♥</Text>
          </View>
        )}
      </View>

      <View style={styles.recipeInfo}>
        <Text style={styles.recipeName} numberOfLines={1}>
          {recipe.recipeName}
        </Text>

        <View style={styles.recipeBottomRow}>
          <Text style={styles.recipeTime}>
            ◷ {recipe.cookingTime}
          </Text>

          <Text style={styles.viewDetails}>
            View →
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.screen}>
      <StatusBar
        backgroundColor={COLORS.background}
        barStyle="dark-content"
      />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Premium Header */}
        <View style={styles.header}>
          <View style={styles.topRow}>
            <View style={styles.brandContainer}>
              <View style={styles.brandIcon}>
                <Text style={styles.brandEmoji}>🌿</Text>
              </View>

              <View>
                <Text style={styles.appName}>My Recipe Book</Text>
                <Text style={styles.brandSubtitle}>YOUR PERSONAL COOKBOOK</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.logoutButton}
              onPress={handleLogout}
              activeOpacity={0.8}
            >
              <Text style={styles.logoutIcon}>↗</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.welcomeContainer}>
            <Text style={styles.greetingLabel}>YOUR KITCHEN, YOUR STORY</Text>

            <Text style={styles.welcome}>
              Welcome back! 👋
            </Text>

            <Text style={styles.subtitle}>
              What delicious creation is on your mind today?
            </Text>
          </View>

          {/* Statistics */}
          <View style={styles.statsCard}>
            <View style={styles.statsLeft}>
              <View style={styles.statsIcon}>
                <Text style={styles.statsEmoji}>📖</Text>
              </View>

              <View>
                <Text style={styles.statsLabel}>YOUR COLLECTION</Text>
                <Text style={styles.statsNumber}>
                  {recipes.length} Recipes
                </Text>
              </View>
            </View>

            <View style={styles.statsDivider} />

            <View style={styles.statsRight}>
              <Text style={styles.statsSmallLabel}>FAVOURITES</Text>
              <Text style={styles.favouriteCount}>
                {recipes.filter((recipe) => recipe.isFavourite === true).length} ♥
              </Text>
            </View>
          </View>
        </View>

        {/* Search */}
        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>⌕</Text>

          <TextInput
            style={styles.search}
            placeholder="Search your recipes..."
            placeholderTextColor={COLORS.muted}
            value={search}
            onChangeText={setSearch}
          />

          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Text style={styles.clearSearch}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Add Recipe */}
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('AddRecipe')}
          activeOpacity={0.88}
        >
          <View style={styles.addIconContainer}>
            <Text style={styles.addIcon}>＋</Text>
          </View>

          <View style={styles.addTextContainer}>
            <Text style={styles.addButtonText}>Create a New Recipe</Text>
            <Text style={styles.addSubtitle}>Add something delicious</Text>
          </View>

          <Text style={styles.addArrow}>→</Text>
        </TouchableOpacity>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('CookingTimer')}
            activeOpacity={0.85}
          >
            <View style={[styles.actionIcon, styles.timerIconBackground]}>
              <Text style={styles.actionEmoji}>⏱️</Text>
            </View>

            <Text style={styles.actionTitle}>Cooking Timer</Text>
            <Text style={styles.actionSubtitle}>Track your time</Text>
            <Text style={styles.actionArrow}>↗</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('ShoppingList')}
            activeOpacity={0.85}
          >
            <View style={[styles.actionIcon, styles.shoppingIconBackground]}>
              <Text style={styles.actionEmoji}>🛒</Text>
            </View>

            <Text style={styles.actionTitle}>Shopping List</Text>
            <Text style={styles.actionSubtitle}>Your ingredients</Text>
            <Text style={styles.actionArrow}>↗</Text>
          </TouchableOpacity>
        </View>

        {/* What's in My Kitchen */}
        <View style={styles.kitchenCard}>
          <View style={styles.kitchenHeader}>
            <View style={styles.kitchenIcon}>
              <Text style={styles.kitchenEmoji}>🥑</Text>
            </View>

            <View style={styles.kitchenHeading}>
              <Text style={styles.kitchenTitle}>What's in My Kitchen?</Text>
              <Text style={styles.kitchenSubtitle}>
                Make something with what you have.
              </Text>
            </View>
          </View>

          <TextInput
            style={styles.kitchenInput}
            placeholder="e.g. chicken, rice, onion"
            placeholderTextColor={COLORS.muted}
            value={kitchenIngredients}
            onChangeText={(value) => {
              setKitchenIngredients(value);
              setShowMatches(false);
            }}
            multiline
          />

          <TouchableOpacity
            style={styles.findButton}
            onPress={handleFindRecipes}
            activeOpacity={0.85}
          >
            <Text style={styles.findButtonText}>Find My Recipes</Text>
            <Text style={styles.findButtonArrow}>→</Text>
          </TouchableOpacity>

          {showMatches && (
            <View style={styles.matchContainer}>
              <Text style={styles.matchTitle}>
                {matchedRecipes.length > 0
                  ? `Found ${matchedRecipes.length} Matching Recipe(s) 🎉`
                  : 'No Matching Recipes Found'}
              </Text>

              {matchedRecipes.length > 0 ? (
                matchedRecipes.map((recipe) => renderRecipeCard(recipe))
              ) : (
                <Text style={styles.noMatchText}>
                  Try entering different ingredients.
                </Text>
              )}

              <TouchableOpacity
                style={styles.clearButton}
                onPress={clearKitchenSearch}
              >
                <Text style={styles.clearButtonText}>Clear Search</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* My Recipes Section */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionEyebrow}>EXPLORE YOUR COLLECTION</Text>
            <Text style={styles.sectionTitle}>My Recipes</Text>
            <Text style={styles.sectionSubtitle}>
              Delicious moments, made by you.
            </Text>
          </View>

          <View style={styles.recipeCountBadge}>
            <Text style={styles.recipeCount}>
              {recipes.length}
            </Text>
          </View>
        </View>

        {/* Filters */}
        <View style={styles.filterRow}>
          <TouchableOpacity
            style={[
              styles.filterButton,
              !showFavouritesOnly && styles.activeFilterButton,
            ]}
            onPress={() => setShowFavouritesOnly(false)}
            activeOpacity={0.85}
          >
            <Text
              style={[
                styles.filterText,
                !showFavouritesOnly && styles.activeFilterText,
              ]}
            >
              All Recipes
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterButton,
              showFavouritesOnly && styles.activeFilterButton,
            ]}
            onPress={() => setShowFavouritesOnly(true)}
            activeOpacity={0.85}
          >
            <Text
              style={[
                styles.filterText,
                showFavouritesOnly && styles.activeFilterText,
              ]}
            >
              ♥ Favourites
            </Text>
          </TouchableOpacity>
        </View>

        {/* Recipe List */}
        {loading ? (
          <ActivityIndicator
            size="large"
            color={COLORS.primary}
            style={styles.loader}
          />
        ) : displayedRecipes.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>
              {showFavouritesOnly ? '💚' : '🍲'}
            </Text>

            <Text style={styles.emptyTitle}>
              {showFavouritesOnly
                ? 'No Favourite Recipes Yet'
                : recipes.length === 0
                  ? 'Your Cookbook is Empty'
                  : 'No Recipes Found'}
            </Text>

            <Text style={styles.emptyText}>
              {showFavouritesOnly
                ? 'Tap the heart on any recipe to save it here.'
                : recipes.length === 0
                  ? 'Start your cooking journey by adding your first recipe.'
                  : 'Try searching with another recipe name.'}
            </Text>

            {recipes.length === 0 && !showFavouritesOnly && (
              <TouchableOpacity
                style={styles.emptyAddButton}
                onPress={() => navigation.navigate('AddRecipe')}
              >
                <Text style={styles.emptyAddButtonText}>
                  + Add Your First Recipe
                </Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <View style={styles.recipeList}>
            {displayedRecipes.map((recipe) => renderRecipeCard(recipe))}
          </View>
        )}

        <Text style={styles.footer}>
          MADE WITH ♥ FOR FOOD LOVERS
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
  },
  content: {
    paddingBottom: 35,
  },

  // Header
  header: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 22,
    paddingTop: 55,
    paddingBottom: 25,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandIcon: {
    width: 43,
    height: 43,
    borderRadius: 15,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },
  brandEmoji: {
    fontSize: 22,
  },
  appName: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.primaryDark,
    letterSpacing: 0.2,
  },
  brandSubtitle: {
    fontSize: 8,
    letterSpacing: 1.7,
    color: COLORS.secondary,
    marginTop: 4,
    fontWeight: '700',
  },
  logoutButton: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutIcon: {
    fontSize: 22,
    color: COLORS.danger,
    fontWeight: 'bold',
  },
  welcomeContainer: {
    marginTop: 34,
  },
  greetingLabel: {
    color: COLORS.secondary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2,
  },
  welcome: {
    fontSize: 29,
    fontWeight: '800',
    color: COLORS.text,
    marginTop: 9,
    letterSpacing: -0.8,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.secondary,
    marginTop: 8,
    lineHeight: 20,
  },

  // Stats
  statsCard: {
    backgroundColor: COLORS.primary,
    borderRadius: 21,
    padding: 18,
    marginTop: 25,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statsIcon: {
    width: 45,
    height: 45,
    borderRadius: 15,
    backgroundColor: '#FFFFFF22',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  statsEmoji: {
    fontSize: 22,
  },
  statsLabel: {
    color: '#DCE9DF',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.4,
  },
  statsNumber: {
    color: COLORS.white,
    fontSize: 21,
    fontWeight: '800',
    marginTop: 4,
  },
  statsDivider: {
    width: 1,
    height: 38,
    backgroundColor: '#FFFFFF44',
    marginHorizontal: 12,
  },
  statsRight: {
    alignItems: 'center',
  },
  statsSmallLabel: {
    color: '#DCE9DF',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
  },
  favouriteCount: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: '800',
    marginTop: 5,
  },

  // Search
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    marginHorizontal: 20,
    marginTop: 22,
    borderRadius: 17,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    minHeight: 55,
  },
  searchIcon: {
    fontSize: 27,
    color: COLORS.primary,
    marginRight: 10,
  },
  search: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 14,
    color: COLORS.text,
  },
  clearSearch: {
    color: COLORS.secondary,
    fontSize: 18,
    padding: 5,
  },

  // Add Recipe
  addButton: {
    backgroundColor: COLORS.primary,
    marginHorizontal: 20,
    marginTop: 16,
    padding: 15,
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
  },
  addIconContainer: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: '#FFFFFF22',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addIcon: {
    color: COLORS.white,
    fontSize: 27,
  },
  addTextContainer: {
    flex: 1,
    marginLeft: 12,
  },
  addButtonText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '800',
  },
  addSubtitle: {
    color: '#DCE9DF',
    fontSize: 11,
    marginTop: 4,
  },
  addArrow: {
    color: COLORS.white,
    fontSize: 23,
    marginRight: 4,
  },

  // Quick Actions
  quickActions: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginTop: 14,
    gap: 12,
  },
  actionCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 19,
    padding: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  actionIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 13,
  },
  timerIconBackground: {
    backgroundColor: '#F8EEDC',
  },
  shoppingIconBackground: {
    backgroundColor: '#E7F0E8',
  },
  actionEmoji: {
    fontSize: 21,
  },
  actionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.text,
  },
  actionSubtitle: {
    fontSize: 10,
    color: COLORS.secondary,
    marginTop: 5,
  },
  actionArrow: {
    position: 'absolute',
    right: 14,
    top: 14,
    fontSize: 16,
    color: COLORS.primary,
  },

  // Kitchen
  kitchenCard: {
    backgroundColor: COLORS.white,
    marginHorizontal: 20,
    marginTop: 22,
    padding: 18,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  kitchenHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  kitchenIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: '#F0F2E7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  kitchenEmoji: {
    fontSize: 23,
  },
  kitchenHeading: {
    flex: 1,
  },
  kitchenTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
  },
  kitchenSubtitle: {
    fontSize: 11,
    color: COLORS.secondary,
    marginTop: 5,
  },
  kitchenInput: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    padding: 14,
    marginTop: 17,
    minHeight: 75,
    textAlignVertical: 'top',
    fontSize: 13,
    color: COLORS.text,
  },
  findButton: {
    backgroundColor: COLORS.primary,
    padding: 14,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    marginTop: 12,
  },
  findButtonText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '800',
  },
  findButtonArrow: {
    color: COLORS.white,
    fontSize: 18,
    marginLeft: 10,
  },
  matchContainer: {
    marginTop: 18,
  },
  matchTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.primary,
    marginBottom: 12,
  },
  noMatchText: {
    fontSize: 12,
    color: COLORS.secondary,
    marginTop: 5,
  },
  clearButton: {
    alignSelf: 'flex-start',
    marginTop: 15,
    paddingVertical: 10,
    paddingHorizontal: 15,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 10,
  },
  clearButtonText: {
    color: COLORS.primary,
    fontWeight: '800',
    fontSize: 12,
  },

  // Section
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: 31,
    marginBottom: 18,
  },
  sectionEyebrow: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: COLORS.secondary,
  },
  sectionTitle: {
    fontSize: 25,
    fontWeight: '800',
    color: COLORS.text,
    marginTop: 5,
    letterSpacing: -0.5,
  },
  sectionSubtitle: {
    fontSize: 11,
    color: COLORS.secondary,
    marginTop: 5,
  },
  recipeCountBadge: {
    backgroundColor: COLORS.primaryLight,
    minWidth: 43,
    height: 43,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recipeCount: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.primary,
  },

  // Filters
  filterRow: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 17,
    gap: 10,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 13,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  activeFilterButton: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.secondary,
  },
  activeFilterText: {
    color: COLORS.white,
  },

  // Recipe Cards
  recipeList: {
    paddingHorizontal: 20,
  },
  recipeCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    marginBottom: 17,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  recipeImageContainer: {
    position: 'relative',
  },
  recipeImage: {
    width: '100%',
    height: 190,
    resizeMode: 'cover',
  },
  imagePlaceholder: {
    height: 160,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderEmoji: {
    fontSize: 50,
  },
  favouriteBadge: {
    position: 'absolute',
    top: 13,
    right: 13,
    width: 35,
    height: 35,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  favouriteBadgeText: {
    color: '#D65F6B',
    fontSize: 19,
  },
  recipeInfo: {
    padding: 16,
  },
  recipeName: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.text,
  },
  recipeBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  recipeTime: {
    fontSize: 12,
    color: COLORS.secondary,
  },
  viewDetails: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primary,
  },

  // Empty State
  loader: {
    marginTop: 35,
  },
  emptyContainer: {
    backgroundColor: COLORS.white,
    marginHorizontal: 20,
    padding: 28,
    borderRadius: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 13,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 12,
    color: COLORS.secondary,
    textAlign: 'center',
    marginTop: 9,
    lineHeight: 19,
  },
  emptyAddButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 12,
    marginTop: 18,
  },
  emptyAddButtonText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '800',
  },

  // Footer
  footer: {
    textAlign: 'center',
    color: COLORS.muted,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginTop: 28,
  },
});
