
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

  const filteredRecipes = recipes.filter((recipe) =>
    recipe.recipeName?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View style={styles.topRow}>
          <View>
            <Text style={styles.appName}>🍃 My Recipe Book</Text>
            <Text style={styles.headerSmall}>YOUR PERSONAL COOKBOOK</Text>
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

      <TouchableOpacity
        style={styles.addButton}
        onPress={() => navigation.navigate('AddRecipe')}
        activeOpacity={0.85}
      >
        <Text style={styles.addIcon}>＋</Text>
        <Text style={styles.addButtonText}>Add New Recipe</Text>
      </TouchableOpacity>

      <View style={styles.sectionHeader}>
        <View>
          <Text style={styles.sectionTitle}>My Recipes</Text>
          <Text style={styles.sectionSubtitle}>
            Your delicious creations
          </Text>
        </View>
        <Text style={styles.recipeCount}>{recipes.length} recipes</Text>
      </View>

      {loading ? (
        <ActivityIndicator
          size="large"
          color="#2E7D5B"
          style={styles.loader}
        />
      ) : filteredRecipes.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyEmoji}>🍲</Text>
          <Text style={styles.emptyTitle}>
            {recipes.length === 0
              ? 'No Recipes Yet!'
              : 'No Recipes Found!'}
          </Text>
          <Text style={styles.emptyText}>
            {recipes.length === 0
              ? 'Start adding your favourite recipes to your personal cookbook.'
              : 'Try searching with another recipe name.'}
          </Text>
        </View>
      ) : (
        <View style={styles.recipeList}>
          {filteredRecipes.map((recipe) => (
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
                <Text style={styles.recipeName} numberOfLines={1}>
                  {recipe.recipeName}
                </Text>

                <Text style={styles.recipeTime}>
                  ⏱️ {recipe.cookingTime}
                </Text>

                <Text style={styles.viewDetails}>
                  View Recipe Details →
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <Text style={styles.footer}>Made with ❤️ for food lovers</Text>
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
  recipeName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2E6549',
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
