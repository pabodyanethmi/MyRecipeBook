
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

import { doc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../services/firebaseConfig';

export default function EditRecipeScreen({ route, navigation }) {
  const { recipe } = route.params;

  const [recipeName, setRecipeName] = useState(recipe.recipeName || '');
  const [ingredients, setIngredients] = useState(recipe.ingredients || '');
  const [cookingTime, setCookingTime] = useState(recipe.cookingTime || '');
  const [instructions, setInstructions] = useState(recipe.instructions || '');
  const [loading, setLoading] = useState(false);

  const handleUpdateRecipe = async () => {
    if (!recipeName.trim() || !ingredients.trim() ||
        !cookingTime.trim() || !instructions.trim()) {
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

      await updateDoc(recipeRef, {
        recipeName: recipeName.trim(),
        ingredients: ingredients.trim(),
        cookingTime: cookingTime.trim(),
        instructions: instructions.trim(),
      });

      Alert.alert('Success', 'Recipe updated successfully!', [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error) {
      console.log('Update Recipe Error:', error);
      Alert.alert('Error', 'Could not update recipe.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Edit Recipe</Text>
        <Text style={styles.subtitle}>
          Update your favourite recipe
        </Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>Recipe Name</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter recipe name"
          value={recipeName}
          onChangeText={setRecipeName}
        />

        <Text style={styles.label}>Cooking Time</Text>
        <TextInput
          style={styles.input}
          placeholder="Example: 30 minutes"
          value={cookingTime}
          onChangeText={setCookingTime}
        />

        <Text style={styles.label}>Ingredients</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Enter ingredients"
          value={ingredients}
          onChangeText={setIngredients}
          multiline
        />

        <Text style={styles.label}>Instructions</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Enter cooking instructions"
          value={instructions}
          onChangeText={setInstructions}
          multiline
        />

        <TouchableOpacity
          style={styles.updateButton}
          onPress={handleUpdateRecipe}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Update Recipe</Text>
          )}
        </TouchableOpacity>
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
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    padding: 15,
    fontSize: 15,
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
