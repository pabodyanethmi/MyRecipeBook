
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
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../services/firebaseConfig';

const CLOUD_NAME = 'mu0mmveh';
const UPLOAD_PRESET = 'my_recipe_book';

export default function AddRecipeScreen({ navigation }) {
  const [recipeName, setRecipeName] = useState('');
  const [ingredients, setIngredients] = useState('');
  const [instructions, setInstructions] = useState('');
  const [cookingTime, setCookingTime] = useState('');
  const [image, setImage] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);
  const [loading, setLoading] = useState(false);

  // Select image from gallery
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

  // Upload Base64 image to Cloudinary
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

  // Save recipe to Firestore
  const handleSaveRecipe = async () => {
    if (
      !recipeName.trim() ||
      !ingredients.trim() ||
      !instructions.trim() ||
      !cookingTime.trim()
    ) {
      Alert.alert('Error', 'Please fill all fields.');
      return;
    }

    if (!image || !imageBase64) {
      Alert.alert('Error', 'Please select a food image again.');
      return;
    }

    if (!auth.currentUser) {
      Alert.alert('Error', 'Please login first.');
      return;
    }

    try {
      setLoading(true);

      const imageUrl = await uploadImage();
      const userId = auth.currentUser.uid;

      await addDoc(
        collection(db, 'users', userId, 'recipes'),
        {
          recipeName: recipeName.trim(),
          ingredients: ingredients.trim(),
          instructions: instructions.trim(),
          cookingTime: cookingTime.trim(),
          imageUrl: imageUrl,
          createdAt: serverTimestamp(),
        }
      );

      Alert.alert('Success', 'Recipe saved successfully!');
      navigation.goBack();

    } catch (error) {
      console.log('Save Recipe Error:', error);
      Alert.alert(
        'Error',
        error.message || 'Failed to save recipe.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.title}>Add New Recipe</Text>

      <Text style={styles.subtitle}>
        Add your favourite recipe to your book.
      </Text>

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

      <Text style={styles.label}>Recipe Name</Text>

      <TextInput
        style={styles.input}
        placeholder="Enter recipe name"
        value={recipeName}
        onChangeText={setRecipeName}
        editable={!loading}
      />

      <Text style={styles.label}>Ingredients</Text>

      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="Enter ingredients"
        value={ingredients}
        onChangeText={setIngredients}
        multiline
        editable={!loading}
      />

      <Text style={styles.label}>Cooking Instructions</Text>

      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="Enter cooking instructions"
        value={instructions}
        onChangeText={setInstructions}
        multiline
        editable={!loading}
      />

      <Text style={styles.label}>Cooking Time</Text>

      <TextInput
        style={styles.input}
        placeholder="Example: 30 minutes"
        value={cookingTime}
        onChangeText={setCookingTime}
        editable={!loading}
      />

      <TouchableOpacity
        style={styles.button}
        onPress={handleSaveRecipe}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>
            Save Recipe
          </Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAF8',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#2E7D5B',
    marginTop: 35,
  },
  subtitle: {
    fontSize: 14,
    color: '#777',
    marginTop: 8,
    marginBottom: 25,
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
    marginBottom: 25,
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
  label: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    fontSize: 15,
    marginBottom: 20,
  },
  textArea: {
    height: 110,
    textAlignVertical: 'top',
  },
  button: {
    backgroundColor: '#2E7D5B',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 5,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
