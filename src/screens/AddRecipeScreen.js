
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
} from 'react-native';

import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../services/firebaseConfig';

export default function AddRecipeScreen({ navigation }) {
  const [recipeName, setRecipeName] = useState('');
  const [ingredients, setIngredients] = useState('');
  const [instructions, setInstructions] = useState('');
  const [cookingTime, setCookingTime] = useState('');
  const [loading, setLoading] = useState(false);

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

    if (!auth.currentUser) {
      Alert.alert('Error', 'Please login first.');
      return;
    }

    try {
      setLoading(true);

      const userId = auth.currentUser.uid;

      await addDoc(
        collection(db, 'users', userId, 'recipes'),
        {
          recipeName: recipeName.trim(),
          ingredients: ingredients.trim(),
          instructions: instructions.trim(),
          cookingTime: cookingTime.trim(),
          createdAt: serverTimestamp(),
        }
      );

      Alert.alert('Success', 'Recipe saved successfully!');

      navigation.goBack();
    } catch (error) {
      console.log('Save Recipe Error:', error);
      Alert.alert('Error', 'Failed to save recipe.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Add New Recipe</Text>
      <Text style={styles.subtitle}>
        Add your favourite recipe to your book.
      </Text>

      <Text style={styles.label}>Recipe Name</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter recipe name"
        value={recipeName}
        onChangeText={setRecipeName}
      />

      <Text style={styles.label}>Ingredients</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="Enter ingredients"
        value={ingredients}
        onChangeText={setIngredients}
        multiline
      />

      <Text style={styles.label}>Cooking Instructions</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="Enter cooking instructions"
        value={instructions}
        onChangeText={setInstructions}
        multiline
      />

      <Text style={styles.label}>Cooking Time</Text>
      <TextInput
        style={styles.input}
        placeholder="Example: 30 minutes"
        value={cookingTime}
        onChangeText={setCookingTime}
      />

      <TouchableOpacity
        style={styles.button}
        onPress={handleSaveRecipe}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Save Recipe</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAF8',
    padding: 20,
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
  label: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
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
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 30,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
