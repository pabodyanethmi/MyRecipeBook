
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
} from 'react-native';

import { collection, getDocs } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { useFocusEffect } from '@react-navigation/native';
import { auth, db } from '../services/firebaseConfig';

export default function HomeScreen({ navigation }) {
  const [search, setSearch] = useState('');
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);

  // Favourite filter
  const [showFavouritesOnly, setShowFavouritesOnly] = useState(false);

  // What's in My Kitchen feature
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

  // Search recipes by name
  const filteredRecipes = recipes.filter((recipe) =>
    recipe.recipeName?.toLowerCase().includes(search.toLowerCase())
  );

  // Filter favourite recipes
  const displayedRecipes = showFavouritesOnly
    ? filteredRecipes.filter((recipe) => recipe.isFavourite === true)
    : filteredRecipes;

  // Find recipes using available kitchen ingredients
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

  // Reusable recipe card
  const renderRecipeCard = (recipe) => (
    <TouchableOpacity
      key={recipe.id}
      style={styles.recipeCard}
      onPress={() =>
        navigation.navigate('RecipeDetails', { recipe })
      }
      activeOpacity={0.85}
    >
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

      <View style={styles.recipeInfo}>
        <View style={styles.recipeTitleRow}>
          <Text style={styles.recipeName} numberOfLines={1}>
            {recipe.recipeName}
          </Text>

          {recipe.isFavourite === true && (
            <Text style={styles.favouriteIcon}>❤️</Text>
          )}
        </View>

        <Text style={styles.recipeTime}>
          ⏱️ {recipe.cookingTime}
        </Text>

        <Text style={styles.viewDetails}>
          View Recipe Details →
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.topRow}>
          <View>
            <Text style={styles.appName}>🍃 My Recipe Book</Text>
            <Text style={styles.headerSmall}>
              YOUR PERSONAL COOKBOOK
            </Text>
          </View>

          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
          >
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.welcome}>Welcome Back! 👋</Text>

        <Text style={styles.subtitle}>
          What delicious meal will you make today?
        </Text>

        <View style={styles.statsCard}>
          <View>
            <Text style={styles.statsNumber}>{recipes.length}</Text>
            <Text style={styles.statsLabel}>My Recipes</Text>
          </View>

          <Text style={styles.statsEmoji}>🥗</Text>
        </View>
      </View>

      {/* Recipe Search */}
      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>🔍</Text>

        <TextInput
          style={styles.search}
          placeholder="Search your favourite recipes..."
          placeholderTextColor="#999"
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {/* Add Recipe Button */}
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => navigation.navigate('AddRecipe')}
        activeOpacity={0.85}
      >
        <Text style={styles.addIcon}>＋</Text>
        <Text style={styles.addButtonText}>Add New Recipe</Text>
      </TouchableOpacity>

      {/* Cooking Timer Button */}
      <TouchableOpacity
        style={styles.timerButton}
        onPress={() => navigation.navigate('CookingTimer')}
        activeOpacity={0.85}
      >
        <Text style={styles.timerButtonIcon}>⏱️</Text>
        <Text style={styles.timerButtonText}>Cooking Timer</Text>
        <Text style={styles.timerArrow}>→</Text>
      </TouchableOpacity>

      {/* Shopping List Button */}
      <TouchableOpacity
        style={styles.shoppingButton}
        onPress={() => navigation.navigate('ShoppingList')}
        activeOpacity={0.85}
      >
        <Text style={styles.shoppingButtonIcon}>🛒</Text>
        <Text style={styles.shoppingButtonText}>
          Shopping List
        </Text>
        <Text style={styles.shoppingArrow}>→</Text>
      </TouchableOpacity>

      {/* What's in My Kitchen */}
      <View style={styles.kitchenCard}>
        <Text style={styles.kitchenTitle}>
          🍳 What's in My Kitchen?
        </Text>

        <Text style={styles.kitchenSubtitle}>
          Enter the ingredients you have and find recipes you can make.
        </Text>

        <TextInput
          style={styles.kitchenInput}
          placeholder="Example: chicken, rice, onion"
          placeholderTextColor="#999"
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
          <Text style={styles.findButtonText}>
            🔍 Find Recipes
          </Text>
        </TouchableOpacity>

        {showMatches && (
          <View style={styles.matchContainer}>
            <Text style={styles.matchTitle}>
              {matchedRecipes.length > 0
                ? 'Found ' + matchedRecipes.length + ' Matching Recipe(s) 🎉'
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
              <Text style={styles.clearButtonText}>
                Clear Search
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* My Recipes */}
      <View style={styles.sectionHeader}>
        <View>
          <Text style={styles.sectionTitle}>My Recipes</Text>
          <Text style={styles.sectionSubtitle}>
            Your delicious creations
          </Text>
        </View>

        <Text style={styles.recipeCount}>
          {recipes.length} recipes
        </Text>
      </View>

      {/* Recipe Filters */}
      <View style={styles.filterRow}>
        <TouchableOpacity
          style={[
            styles.filterButton,
            !showFavouritesOnly && styles.activeFilterButton,
          ]}
          onPress={() => setShowFavouritesOnly(false)}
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
        >
          <Text
            style={[
              styles.filterText,
              showFavouritesOnly && styles.activeFilterText,
            ]}
          >
            ❤️ Favourites
          </Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator
          size="large"
          color="#2E7D5B"
          style={styles.loader}
        />
      ) : displayedRecipes.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyEmoji}>
            {showFavouritesOnly ? '❤️' : '🍲'}
          </Text>

          <Text style={styles.emptyTitle}>
            {showFavouritesOnly
              ? 'No Favourite Recipes Yet!'
              : recipes.length === 0
                ? 'No Recipes Yet!'
                : 'No Recipes Found!'}
          </Text>

          <Text style={styles.emptyText}>
            {showFavouritesOnly
              ? 'Open a recipe and tap the heart button to add it to your favourites.'
              : recipes.length === 0
                ? 'Start adding your favourite recipes to your personal cookbook.'
                : 'Try searching with another recipe name.'}
          </Text>
        </View>
      ) : (
        <View style={styles.recipeList}>
          {displayedRecipes.map((recipe) => renderRecipeCard(recipe))}
        </View>
      )}

      <Text style={styles.footer}>
        Made with ❤️ for food lovers
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7FAF7',
  },
  content: {
    paddingBottom: 30,
  },
  header: {
    backgroundColor: '#E5F2E9',
    paddingHorizontal: 22,
    paddingTop: 55,
    paddingBottom: 25,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  appName: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#246B4A',
  },
  headerSmall: {
    fontSize: 9,
    letterSpacing: 2,
    color: '#6B9078',
    marginTop: 4,
    fontWeight: 'bold',
  },
  logoutButton: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 9,
    paddingHorizontal: 15,
    borderRadius: 20,
  },
  logoutText: {
    color: '#C65353',
    fontSize: 13,
    fontWeight: 'bold',
  },
  welcome: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#263B2F',
    marginTop: 30,
  },
  subtitle: {
    fontSize: 14,
    color: '#718176',
    marginTop: 7,
  },
  statsCard: {
    backgroundColor: '#2E7D5B',
    borderRadius: 18,
    padding: 18,
    marginTop: 23,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statsNumber: {
    fontSize: 29,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  statsLabel: {
    fontSize: 13,
    color: '#E0F0E5',
    marginTop: 3,
  },
  statsEmoji: {
    fontSize: 38,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: 22,
    borderRadius: 14,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: '#E6ECE7',
  },
  searchIcon: {
    fontSize: 18,
  },
  search: {
    flex: 1,
    padding: 15,
    fontSize: 14,
    color: '#333',
  },
  addButton: {
    backgroundColor: '#2E7D5B',
    marginHorizontal: 20,
    marginTop: 16,
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  addIcon: {
    color: '#FFFFFF',
    fontSize: 22,
    marginRight: 8,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  timerButton: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: 12,
    padding: 16,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#2E7D5B',
  },
  timerButtonIcon: {
    fontSize: 20,
    marginRight: 10,
  },
  timerButtonText: {
    color: '#2E7D5B',
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
  },
  timerArrow: {
    fontSize: 20,
    color: '#2E7D5B',
    fontWeight: 'bold',
  },
  shoppingButton: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: 12,
    padding: 16,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2E7D5B',
  },
  shoppingButtonIcon: {
    fontSize: 20,
    marginRight: 10,
  },
  shoppingButtonText: {
    color: '#2E7D5B',
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
  },
  shoppingArrow: {
    fontSize: 20,
    color: '#2E7D5B',
    fontWeight: 'bold',
  },
  kitchenCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: 20,
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#DCEBE0',
  },
  kitchenTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#2E6549',
  },
  kitchenSubtitle: {
    fontSize: 13,
    color: '#7A887D',
    marginTop: 7,
    lineHeight: 20,
  },
  kitchenInput: {
    backgroundColor: '#F7FAF7',
    borderWidth: 1,
    borderColor: '#DCE5DE',
    borderRadius: 12,
    padding: 13,
    marginTop: 15,
    minHeight: 75,
    textAlignVertical: 'top',
    fontSize: 14,
    color: '#333',
  },
  findButton: {
    backgroundColor: '#2E7D5B',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 12,
  },
  findButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  matchContainer: {
    marginTop: 18,
  },
  matchTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#2E6549',
    marginBottom: 12,
  },
  noMatchText: {
    fontSize: 13,
    color: '#89948C',
    marginTop: 5,
  },
  clearButton: {
    alignSelf: 'flex-start',
    marginTop: 15,
    paddingVertical: 9,
    paddingHorizontal: 15,
    backgroundColor: '#E8F3EC',
    borderRadius: 10,
  },
  clearButtonText: {
    color: '#2E7D5B',
    fontWeight: 'bold',
    fontSize: 13,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: 28,
    marginBottom: 17,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#263B2F',
  },
  sectionSubtitle: {
    fontSize: 12,
    color: '#8A978D',
    marginTop: 4,
  },
  recipeCount: {
    fontSize: 12,
    color: '#2E7D5B',
    fontWeight: 'bold',
  },
  filterRow: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 18,
    gap: 10,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DCEBE0',
  },
  activeFilterButton: {
    backgroundColor: '#2E7D5B',
    borderColor: '#2E7D5B',
  },
  filterText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#2E6549',
  },
  activeFilterText: {
    color: '#FFFFFF',
  },
  loader: {
    marginTop: 35,
  },
  recipeList: {
    paddingHorizontal: 20,
  },
  recipeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    marginBottom: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#EDF1ED',
  },
  recipeImage: {
    width: '100%',
    height: 175,
    resizeMode: 'cover',
  },
  imagePlaceholder: {
    height: 130,
    backgroundColor: '#E8F3EC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderEmoji: {
    fontSize: 48,
  },
  recipeInfo: {
    padding: 16,
  },
  recipeTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  recipeName: {
    flex: 1,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2E6549',
  },
  favouriteIcon: {
    fontSize: 18,
    marginLeft: 8,
  },
  recipeTime: {
    fontSize: 13,
    color: '#7A887D',
    marginTop: 9,
  },
  viewDetails: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#2E7D5B',
    marginTop: 13,
  },
  emptyContainer: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    padding: 30,
    borderRadius: 18,
    alignItems: 'center',
  },
  emptyEmoji: {
    fontSize: 55,
    marginBottom: 14,
  },
  emptyTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#2E6549',
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 13,
    color: '#89948C',
    textAlign: 'center',
    marginTop: 9,
    lineHeight: 20,
  },
  footer: {
    textAlign: 'center',
    color: '#A1AAA3',
    fontSize: 12,
    marginTop: 25,
  },
});
