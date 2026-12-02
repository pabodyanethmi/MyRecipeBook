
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
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut(auth);
              // Authentication listener handles navigation.
            } catch (error) {
              console.log('Logout Error:', error);
              Alert.alert(
                'Error',
                'Could not logout. Please try again.'
              );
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
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.appName}>🍲 My Recipe Book</Text>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>

        <Text style={styles.welcome}>Welcome Back!</Text>

        <Text style={styles.subtitle}>
          What would you like to cook today?
        </Text>
      </View>

      <TextInput
        style={styles.search}
        placeholder="Search your recipes..."
        value={search}
        onChangeText={setSearch}
      />

      <TouchableOpacity
        style={styles.addButton}
        onPress={() => navigation.navigate('AddRecipe')}
      >
        <Text style={styles.addButtonText}>+ Add New Recipe</Text>
      </TouchableOpacity>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          My Recipes ({recipes.length})
        </Text>

        {loading ? (
          <ActivityIndicator size="large" color="#2E7D5B" />
        ) : filteredRecipes.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>🥗</Text>

            <Text style={styles.emptyTitle}>
              {recipes.length === 0
                ? 'No Recipes Yet!'
                : 'No Recipes Found!'}
            </Text>

            <Text style={styles.emptyText}>
              {recipes.length === 0
                ? 'Start adding your favourite recipes here.'
                : 'Try searching with another recipe name.'}
            </Text>
          </View>
        ) : (
          filteredRecipes.map((recipe) => (
            <TouchableOpacity
              key={recipe.id}
              style={styles.recipeCard}
              onPress={() =>
                navigation.navigate('RecipeDetails', { recipe })
              }
              activeOpacity={0.7}
            >
              <Text style={styles.recipeName}>
                🍽️ {recipe.recipeName}
              </Text>

              <Text style={styles.recipeTime}>
                ⏱️ {recipe.cookingTime}
              </Text>

              <Text style={styles.viewDetails}>
                View Recipe Details →
              </Text>
            </TouchableOpacity>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAF8',
  },
  header: {
    backgroundColor: '#E8F3EC',
    padding: 25,
    paddingTop: 55,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  appName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2E7D5B',
    marginBottom: 20,
  },
  logoutButton: {
    backgroundColor: '#D9534F',
    alignSelf: 'flex-end',
    paddingVertical: 9,
    paddingHorizontal: 18,
    borderRadius: 8,
    marginBottom: 20,
  },
  logoutButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  welcome: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 15,
    color: '#666',
    marginTop: 8,
  },
  search: {
    backgroundColor: '#fff',
    margin: 20,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    fontSize: 15,
  },
  addButton: {
    backgroundColor: '#2E7D5B',
    marginHorizontal: 20,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
  },
  emptyContainer: {
    backgroundColor: '#fff',
    padding: 35,
    borderRadius: 15,
    alignItems: 'center',
  },
  emptyEmoji: {
    fontSize: 55,
    marginBottom: 15,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  emptyText: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    marginTop: 8,
  },
  recipeCard: {
    backgroundColor: '#fff',
    padding: 18,
    borderRadius: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  recipeName: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#2E7D5B',
    marginBottom: 10,
  },
  recipeTime: {
    fontSize: 14,
    color: '#777',
    marginBottom: 12,
  },
  viewDetails: {
    fontSize: 14,
    color: '#2E7D5B',
    fontWeight: 'bold',
  },
});
