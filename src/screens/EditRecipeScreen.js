
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  Image,
  StatusBar,
} from 'react-native';

import * as ImagePicker from 'expo-image-picker';
import { doc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../services/firebaseConfig';

const CLOUD_NAME = 'mu0mmveh';
const UPLOAD_PRESET = 'my_recipe_book';

const COLORS = {
  background: '#F8F7F1',
  white: '#FFFFFF',
  primary: '#426B53',
  primaryDark: '#31543F',
  sage: '#E7EEE5',
  sageLight: '#F0F4ED',
  text: '#26382D',
  secondary: '#788579',
  border: '#E5E9E1',
  placeholder: '#A0AA9F',
};

export default function EditRecipeScreen({ route, navigation }) {
  const { recipe } = route.params;

  const [recipeName, setRecipeName] = useState(recipe.recipeName || '');
  const [ingredients, setIngredients] = useState(recipe.ingredients || '');
  const [cookingTime, setCookingTime] = useState(recipe.cookingTime || '');
  const [instructions, setInstructions] = useState(recipe.instructions || '');

  const [image, setImage] = useState(recipe.imageUrl || null);
  const [imageBase64, setImageBase64] = useState(null);

  const [loading, setLoading] = useState(false);

  // Select a new image from gallery
  const pickImage = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          'Permission Required',
          'Please allow gallery access.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.7,
        base64: true,
      });

      if (!result.canceled) {
        setImage(result.assets[0].uri);
        setImageBase64(result.assets[0].base64);
      }
    } catch (error) {
      console.log('Image Picker Error:', error);
      Alert.alert('Error', 'Could not select image.');
    }
  };

  // Upload new image to Cloudinary
  const uploadImage = async () => {
    if (!imageBase64) {
      throw new Error('Please select an image again.');
    }

    const formData = new FormData();

    formData.append(
      'file',
      `data:image/jpeg;base64,${imageBase64}`
    );

    formData.append('upload_preset', UPLOAD_PRESET);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
      {
        method: 'POST',
        body: formData,
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error?.message || 'Image upload failed.'
      );
    }

    return data.secure_url;
  };

  // Update recipe in Firestore
  const handleUpdateRecipe = async () => {
    if (
      !recipeName.trim() ||
      !ingredients.trim() ||
      !cookingTime.trim() ||
      !instructions.trim()
    ) {
      Alert.alert('Error', 'Please fill in all fields.');
      return;
    }

    try {
      setLoading(true);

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

      // Keep existing image unless a new one is selected
      let imageUrl = recipe.imageUrl || null;

      if (imageBase64) {
        imageUrl = await uploadImage();
      }

      const updatedData = {
        recipeName: recipeName.trim(),
        ingredients: ingredients.trim(),
        cookingTime: cookingTime.trim(),
        instructions: instructions.trim(),
      };

      if (imageUrl) {
        updatedData.imageUrl = imageUrl;
      }

      await updateDoc(recipeRef, updatedData);

      Alert.alert(
        'Success',
        'Recipe updated successfully!',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      console.log('Update Recipe Error:', error);
      Alert.alert(
        'Error',
        error.message || 'Could not update recipe.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.screen}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={COLORS.background}
      />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <Text style={styles.headerEmoji}>✏️</Text>
          </View>

          <Text style={styles.eyebrow}>MY RECIPE COLLECTION</Text>

          <Text style={styles.title}>Edit Recipe</Text>

          <Text style={styles.subtitle}>
            Make changes and keep your recipe up to date.
          </Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          <View style={styles.formHeading}>
            <Text style={styles.formTitle}>Recipe Details</Text>
            <Text style={styles.formSubtitle}>
              Update your recipe information
            </Text>
          </View>

          {/* Recipe Image */}
          <Text style={styles.label}>Recipe Image</Text>

          <TouchableOpacity
            style={styles.imagePicker}
            onPress={pickImage}
            disabled={loading}
            activeOpacity={0.85}
          >
            {image ? (
              <Image
                source={{ uri: image }}
                style={styles.previewImage}
              />
            ) : (
              <View style={styles.imagePlaceholder}>
                <Text style={styles.imageIcon}>📷</Text>
                <Text style={styles.imagePickerText}>
                  Select Food Image
                </Text>
                <Text style={styles.imageHint}>
                  Choose an image from your gallery
                </Text>
              </View>
            )}

            <View style={styles.changeImageBadge}>
              <Text style={styles.changeImageText}>
                📷 Change Image
              </Text>
            </View>
          </TouchableOpacity>

          {/* Recipe Name */}
          <Text style={styles.label}>Recipe Name</Text>

          <TextInput
            style={styles.input}
            placeholder="Enter recipe name"
            placeholderTextColor={COLORS.placeholder}
            value={recipeName}
            onChangeText={setRecipeName}
            editable={!loading}
          />

          {/* Cooking Time */}
          <Text style={styles.label}>Cooking Time</Text>

          <TextInput
            style={styles.input}
            placeholder="Example: 30 minutes"
            placeholderTextColor={COLORS.placeholder}
            value={cookingTime}
            onChangeText={setCookingTime}
            editable={!loading}
          />

          {/* Ingredients */}
          <Text style={styles.label}>Ingredients</Text>

          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Enter your ingredients"
            placeholderTextColor={COLORS.placeholder}
            value={ingredients}
            onChangeText={setIngredients}
            multiline
            editable={!loading}
          />

          {/* Instructions */}
          <Text style={styles.label}>Cooking Instructions</Text>

          <TextInput
            style={[styles.input, styles.instructionsArea]}
            placeholder="Write your cooking instructions step by step"
            placeholderTextColor={COLORS.placeholder}
            value={instructions}
            onChangeText={setInstructions}
            multiline
            editable={!loading}
          />

          {/* Update Button */}
          <TouchableOpacity
            style={[
              styles.updateButton,
              loading && styles.disabledButton,
            ]}
            onPress={handleUpdateRecipe}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <>
                <ActivityIndicator color={COLORS.white} />
                <Text style={styles.buttonText}>
                  {'  '}Updating Recipe...
                </Text>
              </>
            ) : (
              <>
                <Text style={styles.buttonIcon}>✓</Text>
                <Text style={styles.buttonText}>
                  Save Changes
                </Text>
              </>
            )}
          </TouchableOpacity>

          {/* Cancel Button */}
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => navigation.goBack()}
            disabled={loading}
            activeOpacity={0.85}
          >
            <Text style={styles.cancelButtonText}>
              Cancel
            </Text>
          </TouchableOpacity>
        </View>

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

  content: {
    paddingBottom: 25,
  },

  // Header
  header: {
    backgroundColor: COLORS.sage,
    paddingHorizontal: 24,
    paddingTop: 35,
    paddingBottom: 30,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },

  headerIcon: {
    width: 52,
    height: 52,
    backgroundColor: COLORS.white,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
  },

  headerEmoji: {
    fontSize: 25,
  },

  eyebrow: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: 2,
    marginBottom: 8,
  },

  title: {
    fontSize: 30,
    fontWeight: '800',
    color: COLORS.text,
  },

  subtitle: {
    fontSize: 13,
    color: COLORS.secondary,
    marginTop: 8,
    lineHeight: 20,
  },

  // Form
  form: {
    marginHorizontal: 18,
    marginTop: 22,
    padding: 20,
    backgroundColor: COLORS.white,
    borderRadius: 22,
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

  formHeading: {
    marginBottom: 10,
  },

  formTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.text,
  },

  formSubtitle: {
    fontSize: 12,
    color: COLORS.secondary,
    marginTop: 5,
  },

  label: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 9,
    marginTop: 19,
  },

  // Image Picker
  imagePicker: {
    height: 195,
    backgroundColor: COLORS.sageLight,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    position: 'relative',
  },

  imagePlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },

  imageIcon: {
    fontSize: 39,
    marginBottom: 10,
  },

  imagePickerText: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.primary,
  },

  imageHint: {
    fontSize: 11,
    color: COLORS.secondary,
    marginTop: 6,
  },

  previewImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },

  changeImageBadge: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    backgroundColor: 'rgba(38, 56, 45, 0.85)',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 20,
  },

  changeImageText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '700',
  },

  // Inputs
  input: {
    backgroundColor: COLORS.sageLight,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingHorizontal: 15,
    paddingVertical: 14,
    fontSize: 14,
    color: COLORS.text,
    marginBottom: 3,
  },

  textArea: {
    minHeight: 125,
    textAlignVertical: 'top',
    lineHeight: 22,
  },

  instructionsArea: {
    minHeight: 155,
    textAlignVertical: 'top',
    lineHeight: 22,
  },

  // Update Button
  updateButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 17,
    borderRadius: 16,
    marginTop: 28,
  },

  disabledButton: {
    opacity: 0.7,
  },

  buttonIcon: {
    color: COLORS.white,
    fontSize: 19,
    fontWeight: '900',
    marginRight: 9,
  },

  buttonText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '800',
  },

  // Cancel Button
  cancelButton: {
    alignItems: 'center',
    paddingVertical: 15,
    marginTop: 5,
  },

  cancelButtonText: {
    color: COLORS.secondary,
    fontSize: 14,
    fontWeight: '700',
  },

  // Footer
  footer: {
    textAlign: 'center',
    color: '#9AA397',
    fontSize: 11,
    marginTop: 23,
    letterSpacing: 0.4,
  },
});
