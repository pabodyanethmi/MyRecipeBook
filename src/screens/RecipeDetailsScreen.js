
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';

import { doc, deleteDoc } from 'firebase/firestore';
import { auth, db } from '../services/firebaseConfig';

export default function RecipeDetailsScreen({ route, navigation }) {
  const { recipe } = route.params;

  const handleDeleteRecipe = () => {
    Alert.alert(
      'Delete Recipe',
      'Are you sure you want to delete this recipe?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const userId = auth.currentUser?.uid;

              if (!userId) {
                Alert.alert('Error', 'Please login again.');
                return;
              }

              const recipeRef = doc(
                db,
                'users',
                userId,
                'recipes',
                recipe.id
              );

              await deleteDoc(recipeRef);

              Alert.alert('Success', 'Recipe deleted successfully!', [
                {
                  text: 'OK',
                  onPress: () => navigation.navigate('Home'),
                },
              ]);
            } catch (error) {
              console.log('Delete Recipe Error:', error);
              Alert.alert('Error', 'Could not delete recipe.');
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.emoji}>🍽️</Text>
        <Text style={styles.title}>{recipe.recipeName}</Text>
        <Text style={styles.time}>
          ⏱️ Cooking Time: {recipe.cookingTime}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Ingredients</Text>
        <Text style={styles.content}>{recipe.ingredients}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Cooking Instructions</Text>
        <Text style={styles.content}>{recipe.instructions}</Text>
      </View>

      <TouchableOpacity
        style={styles.editButton}
        onPress={() =>
          navigation.navigate('EditRecipe', { recipe })
        }
      >
        <Text style={styles.buttonText}>✏️ Edit Recipe</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.deleteButton}
        onPress={handleDeleteRecipe}
      >
        <Text style={styles.buttonText}>🗑️ Delete Recipe</Text>
      </TouchableOpacity>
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
    alignItems: 'center',
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  emoji: {
    fontSize: 55,
    marginBottom: 15,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#2E7D5B',
    textAlign: 'center',
  },
  time: {
    fontSize: 15,
    color: '#666',
    marginTop: 12,
  },
  card: {
    backgroundColor: '#fff',
    margin: 20,
    marginBottom: 0,
    padding: 20,
    borderRadius: 15,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#2E7D5B',
    marginBottom: 12,
  },
  content: {
    fontSize: 15,
    color: '#555',
    lineHeight: 24,
  },
  editButton: {
    backgroundColor: '#2E7D5B',
    margin: 20,
    marginBottom: 10,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  deleteButton: {
    backgroundColor: '#D9534F',
    marginHorizontal: 20,
    marginBottom: 35,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
