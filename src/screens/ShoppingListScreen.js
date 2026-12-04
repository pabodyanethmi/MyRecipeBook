
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';

import {
  collection,
  onSnapshot,
  doc,
  updateDoc,
  deleteDoc,
  writeBatch,
} from 'firebase/firestore';

import { auth, db } from '../services/firebaseConfig';

export default function ShoppingListScreen({ navigation }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userId = auth.currentUser?.uid;

    if (!userId) {
      setLoading(false);
      return;
    }

    const shoppingListRef = collection(
      db,
      'users',
      userId,
      'shoppingList'
    );

    const unsubscribe = onSnapshot(
      shoppingListRef,
      (snapshot) => {
        const shoppingItems = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }));

        setItems(shoppingItems);
        setLoading(false);
      },
      (error) => {
        console.log('Shopping List Fetch Error:', error);
        Alert.alert('Error', 'Could not load Shopping List.');
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  // Toggle item checkbox
  const handleToggleItem = async (item) => {
    try {
      const userId = auth.currentUser?.uid;

      if (!userId) return;

      const itemRef = doc(
        db,
        'users',
        userId,
        'shoppingList',
        item.id
      );

      await updateDoc(itemRef, {
        isChecked: !item.isChecked,
      });
    } catch (error) {
      console.log('Update Item Error:', error);
      Alert.alert('Error', 'Could not update item.');
    }
  };

  // Delete one item
  const handleDeleteItem = (itemId) => {
    Alert.alert(
      'Remove Item',
      'Do you want to remove this item?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              const userId = auth.currentUser?.uid;
              if (!userId) return;

              await deleteDoc(
                doc(db, 'users', userId, 'shoppingList', itemId)
              );
            } catch (error) {
              console.log('Delete Item Error:', error);
              Alert.alert('Error', 'Could not remove item.');
            }
          },
        },
      ]
    );
  };

  // Clear all items
  const handleClearAll = () => {
    if (items.length === 0) return;

    Alert.alert(
      'Clear Shopping List',
      'Are you sure you want to remove all items?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            try {
              const userId = auth.currentUser?.uid;
              if (!userId) return;

              const batch = writeBatch(db);

              items.forEach((item) => {
                const itemRef = doc(
                  db,
                  'users',
                  userId,
                  'shoppingList',
                  item.id
                );
                batch.delete(itemRef);
              });

              await batch.commit();
            } catch (error) {
              console.log('Clear List Error:', error);
              Alert.alert('Error', 'Could not clear Shopping List.');
            }
          },
        },
      ]
    );
  };

  const renderItem = ({ item }) => (
    <View style={styles.itemCard}>
      <TouchableOpacity
        style={styles.checkboxArea}
        onPress={() => handleToggleItem(item)}
        activeOpacity={0.8}
      >
        <View style={[
          styles.checkbox,
          item.isChecked && styles.checkedBox,
        ]}>
          {item.isChecked && (
            <Text style={styles.checkMark}>✓</Text>
          )}
        </View>

        <View style={styles.itemInfo}>
          <Text style={[
            styles.ingredientName,
            item.isChecked && styles.completedText,
          ]}>
            {item.ingredient}
          </Text>

          <Text style={styles.recipeName}>
            From: {item.recipeName}
          </Text>
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => handleDeleteItem(item.id)}
        style={styles.deleteItemButton}
      >
        <Text style={styles.deleteItemText}>🗑️</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2E7D5B" />
      </View>
    );
  }

  const completedCount = items.filter(
    (item) => item.isChecked
  ).length;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Text style={styles.backText}>‹ Back</Text>
        </TouchableOpacity>

        <Text style={styles.title}>🛒 Shopping List</Text>

        <Text style={styles.subtitle}>
          Keep track of your shopping ingredients
        </Text>

        <Text style={styles.progress}>
          {completedCount} of {items.length} items completed
        </Text>
      </View>

      {items.length > 0 ? (
        <>
          <FlatList
            data={items}
            renderItem={renderItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />

          <TouchableOpacity
            style={styles.clearButton}
            onPress={handleClearAll}
            activeOpacity={0.85}
          >
            <Text style={styles.clearButtonText}>
              🗑️ Clear All Items
            </Text>
          </TouchableOpacity>
        </>
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyEmoji}>🛒</Text>
          <Text style={styles.emptyTitle}>
            Your Shopping List is Empty
          </Text>
          <Text style={styles.emptyText}>
            Add ingredients from your recipes to get started.
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7FAF7',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F7FAF7',
  },
  header: {
    backgroundColor: '#E5F2E9',
    padding: 22,
    paddingTop: 45,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  backButton: {
    marginBottom: 15,
  },
  backText: {
    fontSize: 16,
    color: '#2E7D5B',
    fontWeight: 'bold',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#246B4A',
  },
  subtitle: {
    fontSize: 13,
    color: '#617568',
    marginTop: 8,
  },
  progress: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2E7D5B',
    marginTop: 15,
  },
  listContent: {
    padding: 20,
    paddingBottom: 10,
  },
  itemCard: {
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 14,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EDF1ED',
  },
  checkboxArea: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: '#2E7D5B',
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkedBox: {
    backgroundColor: '#2E7D5B',
  },
  checkMark: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  itemInfo: {
    flex: 1,
    marginLeft: 12,
  },
  ingredientName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
  },
  completedText: {
    textDecorationLine: 'line-through',
    color: '#999999',
  },
  recipeName: {
    fontSize: 12,
    color: '#89958D',
    marginTop: 4,
  },
  deleteItemButton: {
    padding: 8,
  },
  deleteItemText: {
    fontSize: 19,
  },
  clearButton: {
    backgroundColor: '#D9534F',
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 15,
    borderRadius: 14,
    alignItems: 'center',
  },
  clearButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  emptyEmoji: {
    fontSize: 65,
    marginBottom: 15,
  },
  emptyTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#2E7D5B',
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#89958D',
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 22,
  },
});
