
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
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

              Alert.alert(
                'Success',
                'Recipe deleted successfully!',
                [
                  {
                    text: 'OK',
                    onPress: () => navigation.navigate('Home'),
                  },
                ]
              );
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
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Recipe Image */}
      {recipe.imageUrl ? (
        <Image
          source={{ uri: recipe.imageUrl }}
          style={styles.recipeImage}
        />
      ) : (
        <View style={styles.imagePlaceholder}>
          <Text style={styles.placeholderEmoji}>🍽️</Text>
          <Text style={styles.placeholderText}>
            No Recipe Image
          </Text>
        </View>
      )}

      {/* Recipe Header */}
      <View style={styles.header}>
        <Text style={styles.category}>MY PERSONAL RECIPE</Text>

        <Text style={styles.title}>
          {recipe.recipeName}
        </Text>

        <View style={styles.timeContainer}>
          <Text style={styles.timeIcon}>⏱️</Text>
          <Text style={styles.time}>
            Cooking Time: {recipe.cookingTime}
          </Text>
        </View>
      </View>

      {/* Ingredients */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          🥗 Ingredients
        </Text>

        <View style={styles.divider} />

        <Text style={styles.content}>
          {recipe.ingredients}
        </Text>
      </View>

      {/* Cooking Instructions */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          👩‍🍳 Cooking Instructions
        </Text>

        <View style={styles.divider} />

        <Text style={styles.content}>
          {recipe.instructions}
        </Text>
      </View>

      {/* Edit Button */}
      <TouchableOpacity
        style={styles.editButton}
        onPress={() =>
          navigation.navigate('EditRecipe', { recipe })
        }
        activeOpacity={0.85}
      >
        <Text style={styles.buttonText}>
          ✏️ Edit Recipe
        </Text>
      </TouchableOpacity>

      {/* Delete Button */}
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={handleDeleteRecipe}
        activeOpacity={0.85}
      >
        <Text style={styles.buttonText}>
          🗑️ Delete Recipe
        </Text>
      </TouchableOpacity>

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
  recipeImage: {
    width: '100%',
    height: 260,
    resizeMode: 'cover',
  },
  imagePlaceholder: {
    height: 230,
    backgroundColor: '#E8F3EC',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderEmoji: {
    fontSize: 65,
  },
  placeholderText: {
    fontSize: 14,
    color: '#6B9078',
    marginTop: 10,
  },
  header: {
    backgroundColor: '#E5F2E9',
    padding: 22,
    paddingTop: 25,
    paddingBottom: 25,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  category: {
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 2,
    color: '#6B9078',
    marginBottom: 10,
  },
  title: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#246B4A',
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 15,
  },
  timeIcon: {
    fontSize: 17,
    marginRight: 8,
  },
  time: {
    fontSize: 14,
    color: '#617568',
  },
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: 20,
    padding: 20,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#EDF1ED',
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#2E7D5B',
    marginBottom: 14,
  },
  divider: {
    height: 1,
    backgroundColor: '#E8EEE9',
    marginBottom: 15,
  },
  content: {
    fontSize: 15,
    color: '#555',
    lineHeight: 25,
  },
  editButton: {
    backgroundColor: '#2E7D5B',
    marginHorizontal: 20,
    marginTop: 25,
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  deleteButton: {
    backgroundColor: '#D9534F',
    marginHorizontal: 20,
    marginTop: 12,
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  footer: {
    textAlign: 'center',
    color: '#A1AAA3',
    fontSize: 12,
    marginTop: 25,
    marginBottom: 30,
  },
});
