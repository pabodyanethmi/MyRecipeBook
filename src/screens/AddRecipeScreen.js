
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
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../services/firebaseConfig';

const CLOUD_NAME = 'mu0mmveh';
const UPLOAD_PRESET = 'my_recipe_book';

const COLORS = {
  primary: '#52796F',
  dark: '#354F52',
  background: '#F8F7F2',
  cream: '#F1F0E8',
  white: '#FFFFFF',
  text: '#283D3B',
  secondaryText: '#82918A',
  border: '#E5E8E0',
  lightGreen: '#E8EFE8',
  error: '#C45B52',
};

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
    <View style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={COLORS.background}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            disabled={loading}
          >
            <Text style={styles.backIcon}>‹</Text>
          </TouchableOpacity>

          <View style={styles.headerTextContainer}>
            <Text style={styles.eyebrow}>YOUR PERSONAL COLLECTION</Text>
            <Text style={styles.title}>Create a Recipe</Text>
            <Text style={styles.subtitle}>
              Add something delicious to your cookbook.
            </Text>
          </View>
        </View>

        {/* Image Picker */}
        <View style={styles.section}>
          <View style={styles.sectionHeading}>
            <Text style={styles.sectionTitle}>Recipe Photo</Text>
            <Text style={styles.optionalText}>REQUIRED</Text>
          </View>

          <TouchableOpacity
            style={styles.imagePicker}
            onPress={pickImage}
            disabled={loading}
            activeOpacity={0.85}
          >
            {image ? (
              <>
                <Image
                  source={{ uri: image }}
                  style={styles.previewImage}
                />

                <View style={styles.changeImageBadge}>
                  <Text style={styles.changeImageText}>
                    ✎  Change Photo
                  </Text>
                </View>
              </>
            ) : (
              <View style={styles.imagePlaceholder}>
                <View style={styles.cameraCircle}>
                  <Text style={styles.cameraIcon}>＋</Text>
                </View>

                <Text style={styles.imagePickerTitle}>
                  Add a beautiful food photo
                </Text>

                <Text style={styles.imageHint}>
                  Choose an image from your gallery
                </Text>

                <View style={styles.uploadLabel}>
                  <Text style={styles.uploadLabelText}>
                    SELECT PHOTO
                  </Text>
                </View>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Recipe Information */}
        <View style={styles.formCard}>
          <View style={styles.cardHeading}>
            <Text style={styles.cardTitle}>Recipe Information</Text>
            <Text style={styles.cardSubtitle}>
              Tell us about your dish
            </Text>
          </View>

          {/* Recipe Name */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Recipe Name</Text>

            <TextInput
              style={styles.input}
              placeholder="e.g. Creamy Chicken Pasta"
              placeholderTextColor="#A7B0A9"
              value={recipeName}
              onChangeText={setRecipeName}
              editable={!loading}
            />
          </View>

          {/* Cooking Time */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Cooking Time</Text>

            <TextInput
              style={styles.input}
              placeholder="e.g. 30 minutes"
              placeholderTextColor="#A7B0A9"
              value={cookingTime}
              onChangeText={setCookingTime}
              editable={!loading}
            />
          </View>

          {/* Ingredients */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Ingredients</Text>

            <Text style={styles.fieldHint}>
              Add each ingredient on a new line or separate them with commas.
            </Text>

            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder={'e.g.\n2 cups of pasta\n1 cup of milk\nSalt and pepper'}
              placeholderTextColor="#A7B0A9"
              value={ingredients}
              onChangeText={setIngredients}
              multiline
              editable={!loading}
              textAlignVertical="top"
            />
          </View>

          {/* Instructions */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Cooking Instructions</Text>

            <Text style={styles.fieldHint}>
              Describe the steps to prepare your recipe.
            </Text>

            <TextInput
              style={[styles.input, styles.instructionsArea]}
              placeholder="Write your cooking instructions here..."
              placeholderTextColor="#A7B0A9"
              value={instructions}
              onChangeText={setInstructions}
              multiline
              editable={!loading}
              textAlignVertical="top"
            />
          </View>
        </View>

        {/* Save Button */}
        <TouchableOpacity
          style={[
            styles.saveButton,
            loading && styles.disabledButton,
          ]}
          onPress={handleSaveRecipe}
          disabled={loading}
          activeOpacity={0.85}
        >
          {loading ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <>
              <Text style={styles.saveButtonText}>
                Save to My Recipe Book
              </Text>
              <Text style={styles.saveArrow}>→</Text>
            </>
          )}
        </TouchableOpacity>

        <Text style={styles.footerText}>
          Made with love, saved for your next meal.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  content: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 45,
  },

  header: {
    marginBottom: 28,
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  backIcon: {
    fontSize: 32,
    color: COLORS.dark,
    lineHeight: 36,
    marginTop: -4,
  },

  headerTextContainer: {
    paddingLeft: 2,
  },

  eyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2,
    color: COLORS.primary,
    marginBottom: 9,
  },

  title: {
    fontSize: 29,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.7,
  },

  subtitle: {
    fontSize: 14,
    color: COLORS.secondaryText,
    marginTop: 8,
    lineHeight: 21,
  },

  section: {
    marginBottom: 24,
  },

  sectionHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },

  optionalText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    color: COLORS.primary,
  },

  imagePicker: {
    height: 205,
    backgroundColor: COLORS.lightGreen,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#D5E0D5',
    borderStyle: 'dashed',
    overflow: 'hidden',
  },

  imagePlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 15,
  },

  cameraCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },

  cameraIcon: {
    fontSize: 29,
    color: COLORS.primary,
    fontWeight: '500',
  },

  imagePickerTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.dark,
  },

  imageHint: {
    fontSize: 12,
    color: COLORS.secondaryText,
    marginTop: 6,
  },

  uploadLabel: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 13,
  },

  uploadLabelText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },

  previewImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },

  changeImageBadge: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    backgroundColor: COLORS.dark,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 20,
  },

  changeImageText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '700',
  },

  formCard: {
    backgroundColor: COLORS.white,
    borderRadius: 22,
    padding: 19,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 23,
  },

  cardHeading: {
    marginBottom: 23,
  },

  cardTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.text,
  },

  cardSubtitle: {
    fontSize: 12,
    color: COLORS.secondaryText,
    marginTop: 5,
  },

  inputGroup: {
    marginBottom: 21,
  },

  label: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 9,
  },

  fieldHint: {
    fontSize: 11,
    color: COLORS.secondaryText,
    marginBottom: 9,
    lineHeight: 17,
  },

  input: {
    backgroundColor: '#FAFBF8',
    paddingHorizontal: 15,
    paddingVertical: 14,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
    fontSize: 14,
    color: COLORS.text,
  },

  textArea: {
    height: 145,
    paddingTop: 14,
  },

  instructionsArea: {
    height: 165,
    paddingTop: 14,
  },

  saveButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderRadius: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: COLORS.dark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
  },

  disabledButton: {
    opacity: 0.7,
  },

  saveButtonText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '800',
  },

  saveArrow: {
    color: COLORS.white,
    fontSize: 21,
    fontWeight: '600',
    marginLeft: 10,
  },

  footerText: {
    fontSize: 11,
    color: COLORS.secondaryText,
    textAlign: 'center',
    marginTop: 20,
  },
});
