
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
} from 'react-native';

import * as ImagePicker from 'expo-image-picker';
import { doc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../services/firebaseConfig';

const CLOUD_NAME = 'mu0mmveh';
const UPLOAD_PRESET = 'my_recipe_book';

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
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Edit Recipe</Text>

        <Text style={styles.subtitle}>
          Update your favourite recipe
        </Text>
      </View>

      <View style={styles.form}>

        {/* Recipe Image */}
        <Text style={styles.label}>Recipe Image</Text>

        <TouchableOpacity
          style={styles.imagePicker}
          onPress={pickImage}
          disabled={loading}
        >
          {image ? (
            <Image
              source={{ uri: image }}
              style={styles.previewImage}
            />
          ) : (
            <>
              <Text style={styles.imageIcon}>📷</Text>
              <Text style={styles.imagePickerText}>
                Select Food Image
              </Text>
              <Text style={styles.imageHint}>
                Choose from your gallery
              </Text>
            </>
          )}
        </TouchableOpacity>

        {/* Recipe Name */}
        <Text style={styles.label}>Recipe Name</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter recipe name"
          value={recipeName}
          onChangeText={setRecipeName}
          editable={!loading}
        />

        {/* Cooking Time */}
        <Text style={styles.label}>Cooking Time</Text>

        <TextInput
          style={styles.input}
          placeholder="Example: 30 minutes"
          value={cookingTime}
          onChangeText={setCookingTime}
          editable={!loading}
        />

        {/* Ingredients */}
        <Text style={styles.label}>Ingredients</Text>

        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Enter ingredients"
          value={ingredients}
          onChangeText={setIngredients}
          multiline
          editable={!loading}
        />

        {/* Instructions */}
        <Text style={styles.label}>Cooking Instructions</Text>

        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Enter cooking instructions"
          value={instructions}
          onChangeText={setInstructions}
          multiline
          editable={!loading}
        />

        {/* Update Button */}
        <TouchableOpacity
          style={styles.updateButton}
          onPress={handleUpdateRecipe}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>
              Update Recipe
            </Text>
          )}
        </TouchableOpacity>

      </View>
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
    padding: 25,
    paddingTop: 55,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  title: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#2E7D5B',
  },
  subtitle: {
    fontSize: 15,
    color: '#666',
    marginTop: 8,
  },
  form: {
    padding: 20,
  },
  label: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    marginTop: 12,
  },
  imagePicker: {
    height: 190,
    backgroundColor: '#E8F3EC',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#B8D8C4',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
    overflow: 'hidden',
  },
  imageIcon: {
    fontSize: 40,
    marginBottom: 10,
  },
  imagePickerText: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#2E7D5B',
  },
  imageHint: {
    fontSize: 13,
    color: '#777',
    marginTop: 6,
  },
  previewImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    padding: 15,
    fontSize: 15,
    marginBottom: 8,
  },
  textArea: {
    minHeight: 110,
    textAlignVertical: 'top',
  },
  updateButton: {
    backgroundColor: '#2E7D5B',
    padding: 17,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 25,
    marginBottom: 30,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
