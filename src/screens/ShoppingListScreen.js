
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  StatusBar,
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

const COLORS = {
  background: '#F8F7F2',
  white: '#FFFFFF',
  primary: '#527A62',
  darkGreen: '#304F3D',
  lightGreen: '#E8EFE7',
  softGreen: '#F0F4EE',
  cream: '#F2EBDD',
  text: '#29382E',
  secondary: '#788579',
  border: '#E8E9E1',
  red: '#C66B62',
  lightRed: '#F9ECE9',
};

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

  const completedCount = items.filter(
    (item) => item.isChecked
  ).length;

  const progressPercentage =
    items.length > 0
      ? (completedCount / items.length) * 100
      : 0;

  // Shopping List Item
  const renderItem = ({ item, index }) => (
    <View style={styles.itemCard}>
      <TouchableOpacity
        style={styles.checkboxArea}
        onPress={() => handleToggleItem(item)}
        activeOpacity={0.75}
      >
        <View
          style={[
            styles.checkbox,
            item.isChecked && styles.checkedBox,
          ]}
        >
          {item.isChecked && (
            <Text style={styles.checkMark}>✓</Text>
          )}
        </View>

        <View style={styles.itemInfo}>
          <Text
            style={[
              styles.ingredientName,
              item.isChecked && styles.completedText,
            ]}
          >
            {item.ingredient}
          </Text>

          <Text style={styles.recipeName}>
            From: {item.recipeName || 'My Recipe'}
          </Text>
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => handleDeleteItem(item.id)}
        style={styles.deleteItemButton}
        activeOpacity={0.7}
      >
        <Text style={styles.deleteItemText}>✕</Text>
      </TouchableOpacity>
    </View>
  );

  // Loading Screen
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar
          barStyle="dark-content"
          backgroundColor={COLORS.background}
        />
        <ActivityIndicator
          size="large"
          color={COLORS.primary}
        />
        <Text style={styles.loadingText}>
          Loading your shopping list...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={COLORS.lightGreen}
      />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          activeOpacity={0.7}
        >
          <Text style={styles.backText}>‹  Back</Text>
        </TouchableOpacity>

        <View style={styles.headerIcon}>
          <Text style={styles.headerEmoji}>🛒</Text>
        </View>

        <Text style={styles.title}>Shopping List</Text>

        <Text style={styles.subtitle}>
          Everything you need for your next delicious meal.
        </Text>

        {/* Progress Card */}
        <View style={styles.progressCard}>
          <View style={styles.progressTop}>
            <View>
              <Text style={styles.progressLabel}>
                Shopping Progress
              </Text>

              <Text style={styles.progressCount}>
                {completedCount} of {items.length} completed
              </Text>
            </View>

            <View style={styles.progressBadge}>
              <Text style={styles.progressPercentage}>
                {Math.round(progressPercentage)}%
              </Text>
            </View>
          </View>

          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${progressPercentage}%` },
              ]}
            />
          </View>
        </View>
      </View>

      {/* List Heading */}
      <View style={styles.sectionHeader}>
        <View>
          <Text style={styles.sectionTitle}>
            Your Ingredients
          </Text>

          <Text style={styles.sectionSubtitle}>
            {items.length} {items.length === 1 ? 'item' : 'items'} to shop
          </Text>
        </View>

        {items.length > 0 && (
          <TouchableOpacity
            onPress={handleClearAll}
            style={styles.clearSmallButton}
            activeOpacity={0.7}
          >
            <Text style={styles.clearSmallText}>
              Clear All
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Shopping List */}
      {items.length > 0 ? (
        <FlatList
          data={items}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconContainer}>
            <Text style={styles.emptyEmoji}>🛒</Text>
          </View>

          <Text style={styles.emptyTitle}>
            Your List is Empty
          </Text>

          <Text style={styles.emptyText}>
            Your shopping list is waiting for some delicious
            ingredients. Add ingredients from your recipes
            to get started!
          </Text>

          <TouchableOpacity
            style={styles.emptyButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.85}
          >
            <Text style={styles.emptyButtonText}>
              Explore My Recipes
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },

  loadingText: {
    marginTop: 14,
    fontSize: 14,
    color: COLORS.secondary,
  },

  // Header
  header: {
    backgroundColor: COLORS.lightGreen,
    paddingHorizontal: 24,
    paddingTop: 42,
    paddingBottom: 24,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },

  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 18,
  },

  backText: {
    color: COLORS.primary,
    fontSize: 15,
    fontWeight: '700',
  },

  headerIcon: {
    width: 55,
    height: 55,
    borderRadius: 18,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },

  headerEmoji: {
    fontSize: 27,
  },

  title: {
    fontSize: 29,
    fontWeight: '800',
    color: COLORS.darkGreen,
    letterSpacing: -0.6,
  },

  subtitle: {
    fontSize: 13,
    color: COLORS.secondary,
    marginTop: 7,
    lineHeight: 20,
  },

  // Progress
  progressCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 17,
    marginTop: 22,
  },

  progressTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  progressLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.secondary,
  },

  progressCount: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.darkGreen,
    marginTop: 5,
  },

  progressBadge: {
    backgroundColor: COLORS.lightGreen,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },

  progressPercentage: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.primary,
  },

  progressTrack: {
    height: 7,
    backgroundColor: COLORS.softGreen,
    borderRadius: 10,
    marginTop: 16,
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 10,
  },

  // Section
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 12,
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.text,
  },

  sectionSubtitle: {
    fontSize: 12,
    color: COLORS.secondary,
    marginTop: 4,
  },

  clearSmallButton: {
    backgroundColor: COLORS.lightRed,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 12,
  },

  clearSmallText: {
    color: COLORS.red,
    fontSize: 12,
    fontWeight: '700',
  },

  // List
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 5,
    paddingBottom: 30,
  },

  itemCard: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 15,
    paddingVertical: 17,
    borderRadius: 17,
    marginBottom: 11,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  checkboxArea: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },

  checkbox: {
    width: 25,
    height: 25,
    borderWidth: 1.8,
    borderColor: COLORS.primary,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },

  checkedBox: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },

  checkMark: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '800',
  },

  itemInfo: {
    flex: 1,
    marginLeft: 13,
  },

  ingredientName: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },

  completedText: {
    textDecorationLine: 'line-through',
    color: '#A1AAA1',
  },

  recipeName: {
    fontSize: 11,
    color: COLORS.secondary,
    marginTop: 5,
  },

  deleteItemButton: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: COLORS.lightRed,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },

  deleteItemText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.red,
  },

  // Empty State
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 35,
    paddingBottom: 55,
  },

  emptyIconContainer: {
    width: 110,
    height: 110,
    borderRadius: 35,
    backgroundColor: COLORS.lightGreen,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 23,
  },

  emptyEmoji: {
    fontSize: 52,
  },

  emptyTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: COLORS.darkGreen,
    textAlign: 'center',
  },

  emptyText: {
    fontSize: 13,
    color: COLORS.secondary,
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 21,
  },

  emptyButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 22,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 24,
  },

  emptyButtonText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
  },
});
