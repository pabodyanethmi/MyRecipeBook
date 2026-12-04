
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
  StatusBar,
} from 'react-native';

import {
  doc,
  deleteDoc,
  updateDoc,
  collection,
  addDoc,
} from 'firebase/firestore';

import { auth, db } from '../services/firebaseConfig';

const COLORS = {
  background: '#F8F7F1',
  white: '#FFFFFF',
  primary: '#426B53',
  primaryDark: '#31543F',
  sage: '#E7EEE5',
  sageLight: '#F0F4ED',
  text: '#26382D',
  secondary: '#788579',
  border: '#E8EAE2',
  cream: '#F1EDE1',
  red: '#C75B5B',
  redLight: '#FBEDEC',
};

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
    <View style={styles.screen}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={COLORS.background}
      />

      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Recipe Image */}
        <View style={styles.imageWrapper}>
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

          <View style={styles.imageLabel}>
            <Text style={styles.imageLabelText}>
              MY RECIPE COLLECTION
            </Text>
          </View>
        </View>

        {/* Recipe Header */}
        <View style={styles.header}>
          <Text style={styles.category}>
            PERSONAL RECIPE
          </Text>

          <Text style={styles.title}>
            {recipe.recipeName}
          </Text>

          <View style={styles.infoRow}>
            <View style={styles.timeBadge}>
              <Text style={styles.timeIcon}>⏱️</Text>
              <View>
                <Text style={styles.infoLabel}>COOKING TIME</Text>
                <Text style={styles.time}>
                  {recipe.cookingTime}
                </Text>
              </View>
            </View>

            <View style={styles.personalBadge}>
              <Text style={styles.personalIcon}>🌿</Text>
              <Text style={styles.personalText}>
                Homemade
              </Text>
            </View>
          </View>
        </View>

        {/* Main Actions */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={[
              styles.favouriteButton,
              isFavourite && styles.favouriteActive,
            ]}
            onPress={handleToggleFavourite}
            disabled={favouriteLoading}
            activeOpacity={0.85}
          >
            <Text style={styles.favouriteIcon}>
              {isFavourite ? '❤️' : '🤍'}
            </Text>
            <Text style={styles.favouriteButtonText}>
              {favouriteLoading
                ? 'Updating...'
                : isFavourite
                  ? 'Favourited'
                  : 'Add to Favourites'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.shoppingButton}
            onPress={handleAddToShoppingList}
            disabled={shoppingLoading}
            activeOpacity={0.85}
          >
            <Text style={styles.shoppingIcon}>🛒</Text>
            <Text style={styles.shoppingButtonText}>
              {shoppingLoading
                ? 'Adding...'
                : 'Add to Shopping List'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.shareButton}
            onPress={handleShareRecipe}
            activeOpacity={0.85}
          >
            <Text style={styles.shareIcon}>↗</Text>
            <Text style={styles.shareButtonText}>
              Share Recipe
            </Text>
          </TouchableOpacity>
        </View>

        {/* Ingredients */}
        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconBox}>
              <Text style={styles.sectionIcon}>🥗</Text>
            </View>

            <View>
              <Text style={styles.sectionTitle}>
                Ingredients
              </Text>
              <Text style={styles.sectionSubtitle}>
                Everything you need
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          <Text style={styles.content}>
            {recipe.ingredients}
          </Text>
        </View>

        {/* Cooking Instructions */}
        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconBox}>
              <Text style={styles.sectionIcon}>👩‍🍳</Text>
            </View>

            <View>
              <Text style={styles.sectionTitle}>
                Cooking Instructions
              </Text>
              <Text style={styles.sectionSubtitle}>
                Let's prepare something delicious
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          <Text style={styles.content}>
            {recipe.instructions}
          </Text>
        </View>

        {/* Edit Recipe */}
        <TouchableOpacity
          style={styles.editButton}
          onPress={() =>
            navigation.navigate('EditRecipe', { recipe })
          }
          activeOpacity={0.85}
        >
          <Text style={styles.editIcon}>✏️</Text>
          <Text style={styles.editButtonText}>
            Edit Recipe
          </Text>
        </TouchableOpacity>

        {/* Delete Recipe */}
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={handleDeleteRecipe}
          activeOpacity={0.85}
        >
          <Text style={styles.deleteIcon}>🗑️</Text>
          <Text style={styles.deleteButtonText}>
            Delete Recipe
          </Text>
        </TouchableOpacity>

        <Text style={styles.footer}>
          Made with ❤️ for food lovers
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

  scrollContent: {
    paddingBottom: 30,
  },

  // Image
  imageWrapper: {
    height: 290,
    backgroundColor: COLORS.sage,
    position: 'relative',
  },

  recipeImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },

  imagePlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.sage,
  },

  placeholderEmoji: {
    fontSize: 70,
  },

  placeholderText: {
    fontSize: 14,
    color: COLORS.secondary,
    marginTop: 12,
    fontWeight: '500',
  },

  imageLabel: {
    position: 'absolute',
    bottom: 18,
    left: 20,
    backgroundColor: 'rgba(38, 56, 45, 0.82)',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
  },

  imageLabelText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
  },

  // Header
  header: {
    paddingHorizontal: 23,
    paddingTop: 25,
    paddingBottom: 20,
  },

  category: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: 9,
  },

  title: {
    fontSize: 29,
    fontWeight: '800',
    color: COLORS.text,
    lineHeight: 36,
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 19,
    flexWrap: 'wrap',
    gap: 10,
  },

  timeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.sage,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 15,
  },

  timeIcon: {
    fontSize: 21,
    marginRight: 10,
  },

  infoLabel: {
    fontSize: 9,
    color: COLORS.secondary,
    fontWeight: '700',
    letterSpacing: 1,
  },

  time: {
    fontSize: 14,
    color: COLORS.primaryDark,
    fontWeight: '800',
    marginTop: 3,
  },

  personalBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cream,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderRadius: 15,
  },

  personalIcon: {
    fontSize: 16,
    marginRight: 7,
  },

  personalText: {
    fontSize: 12,
    color: COLORS.text,
    fontWeight: '700',
  },

  // Action Buttons
  actionsContainer: {
    paddingHorizontal: 20,
    gap: 11,
    marginBottom: 8,
  },

  favouriteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 15,
    borderRadius: 16,
  },

  favouriteActive: {
    backgroundColor: COLORS.redLight,
    borderColor: '#F0CECB',
  },

  favouriteIcon: {
    fontSize: 18,
    marginRight: 9,
  },

  favouriteButtonText: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '700',
  },

  shoppingButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 16,
  },

  shoppingIcon: {
    fontSize: 18,
    marginRight: 9,
  },

  shoppingButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '800',
  },

  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.sage,
    paddingVertical: 15,
    borderRadius: 16,
  },

  shareIcon: {
    fontSize: 20,
    color: COLORS.primaryDark,
    marginRight: 9,
    fontWeight: '800',
  },

  shareButtonText: {
    color: COLORS.primaryDark,
    fontSize: 14,
    fontWeight: '700',
  },

  // Content Cards
  card: {
    backgroundColor: COLORS.white,
    marginHorizontal: 20,
    marginTop: 20,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#26382D',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  sectionIconBox: {
    width: 47,
    height: 47,
    borderRadius: 15,
    backgroundColor: COLORS.sageLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 13,
  },

  sectionIcon: {
    fontSize: 23,
  },

  sectionTitle: {
    fontSize: 17,
    color: COLORS.text,
    fontWeight: '800',
  },

  sectionSubtitle: {
    fontSize: 11,
    color: COLORS.secondary,
    marginTop: 4,
  },

  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 17,
  },

  content: {
    fontSize: 14,
    color: '#536257',
    lineHeight: 25,
  },

  // Edit
  editButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    marginHorizontal: 20,
    marginTop: 25,
    paddingVertical: 16,
    borderRadius: 16,
  },

  editIcon: {
    fontSize: 17,
    marginRight: 9,
  },

  editButtonText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '800',
  },

  // Delete
  deleteButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.redLight,
    borderWidth: 1,
    borderColor: '#F0D3D0',
    marginHorizontal: 20,
    marginTop: 12,
    paddingVertical: 15,
    borderRadius: 16,
  },

  deleteIcon: {
    fontSize: 17,
    marginRight: 9,
  },

  deleteButtonText: {
    color: COLORS.red,
    fontSize: 14,
    fontWeight: '800',
  },

  // Footer
  footer: {
    textAlign: 'center',
    color: '#9AA397',
    fontSize: 11,
    marginTop: 28,
    marginBottom: 12,
    letterSpacing: 0.4,
  },
});
