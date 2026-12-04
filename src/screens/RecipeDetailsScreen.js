
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
  Share,
} from 'react-native';

import {
  doc,
  deleteDoc,
  updateDoc,
  collection,
  addDoc,
} from 'firebase/firestore';

import { auth, db } from '../services/firebaseConfig';

export default function RecipeDetailsScreen({ route, navigation }) {
  const { recipe } = route.params;

  const [isFavourite, setIsFavourite] = useState(
    recipe.isFavourite === true
  );
  const [favouriteLoading, setFavouriteLoading] = useState(false);
  const [shoppingLoading, setShoppingLoading] = useState(false);

  // Toggle Favourite
  const handleToggleFavourite = async () => {
    try {
      const userId = auth.currentUser?.uid;

      if (!userId) {
        Alert.alert('Error', 'Please login again.');
        return;
      }

      setFavouriteLoading(true);

      const recipeRef = doc(
        db,
        'users',
        userId,
        'recipes',
        recipe.id
      );

      const newFavouriteStatus = !isFavourite;

      await updateDoc(recipeRef, {
        isFavourite: newFavouriteStatus,
      });

      setIsFavourite(newFavouriteStatus);
      recipe.isFavourite = newFavouriteStatus;

      Alert.alert(
        'Success',
        newFavouriteStatus
          ? 'Recipe added to favourites! ❤️'
          : 'Recipe removed from favourites.'
      );
    } catch (error) {
      console.log('Favourite Error:', error);
      Alert.alert('Error', 'Could not update favourite status.');
    } finally {
      setFavouriteLoading(false);
    }
  };

  // Add Ingredients to Shopping List
  const handleAddToShoppingList = async () => {
    try {
      const userId = auth.currentUser?.uid;

      if (!userId) {
        Alert.alert('Error', 'Please login again.');
        return;
      }

      const ingredients = recipe.ingredients
        .split(/[\n,]+/)
        .map((item) => item.trim())
        .filter((item) => item.length > 0);

      if (ingredients.length === 0) {
        Alert.alert('Error', 'No ingredients found.');
        return;
      }

      setShoppingLoading(true);

      const shoppingListRef = collection(
        db,
        'users',
        userId,
        'shoppingList'
      );

      for (const ingredient of ingredients) {
        await addDoc(shoppingListRef, {
          ingredient,
          recipeName: recipe.recipeName,
          isChecked: false,
          createdAt: new Date(),
        });
      }

      Alert.alert(
        'Success',
        'Ingredients added to your Shopping List! 🛒'
      );
    } catch (error) {
      console.log('Shopping List Error:', error);
      Alert.alert('Error', 'Could not add ingredients to Shopping List.');
    } finally {
      setShoppingLoading(false);
    }
  };

  // Share Recipe
  const handleShareRecipe = async () => {
    try {
      const recipeDetails = `
🍽️ My Recipe Book

Recipe Name: ${recipe.recipeName}

⏱️ Cooking Time: ${recipe.cookingTime}

🥗 Ingredients:
${recipe.ingredients}

👩‍🍳 Cooking Instructions:
${recipe.instructions}

Made with ❤️ using My Recipe Book
      `;

      await Share.share({
        message: recipeDetails,
        title: recipe.recipeName,
      });
    } catch (error) {
      console.log('Share Recipe Error:', error);
      Alert.alert('Error', 'Could not share this recipe.');
    }
  };

  // Delete Recipe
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

      {/* Favourite Button */}
      <TouchableOpacity
        style={[
          styles.favouriteButton,
          isFavourite && styles.favouriteActive,
        ]}
        onPress={handleToggleFavourite}
        disabled={favouriteLoading}
        activeOpacity={0.85}
      >
        <Text style={styles.favouriteButtonText}>
          {favouriteLoading
            ? 'Updating...'
            : isFavourite
              ? '❤️ Remove from Favourites'
              : '🤍 Add to Favourites'}
        </Text>
      </TouchableOpacity>

      {/* Add to Shopping List Button */}
      <TouchableOpacity
        style={styles.shoppingButton}
        onPress={handleAddToShoppingList}
        disabled={shoppingLoading}
        activeOpacity={0.85}
      >
        <Text style={styles.shoppingButtonText}>
          {shoppingLoading
            ? 'Adding Ingredients...'
            : '🛒 Add to Shopping List'}
        </Text>
      </TouchableOpacity>

      {/* Share Recipe Button */}
      <TouchableOpacity
        style={styles.shareButton}
        onPress={handleShareRecipe}
        activeOpacity={0.85}
      >
        <Text style={styles.shareButtonText}>
          📤 Share Recipe
        </Text>
      </TouchableOpacity>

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
  favouriteButton: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: 20,
    padding: 15,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DCEBE0',
  },
  favouriteActive: {
    backgroundColor: '#FCEBEC',
    borderColor: '#F3C6CA',
  },
  favouriteButtonText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#C65365',
  },
  shoppingButton: {
    backgroundColor: '#2E7D5B',
    marginHorizontal: 20,
    marginTop: 12,
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  shoppingButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  shareButton: {
    backgroundColor: '#E5F2E9',
    marginHorizontal: 20,
    marginTop: 12,
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#C8DFCE',
  },
  shareButtonText: {
    color: '#246B4A',
    fontSize: 15,
    fontWeight: 'bold',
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
