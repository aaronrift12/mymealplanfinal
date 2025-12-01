import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Keyboard, Alert } from 'react-native';
import { doc, updateDoc } from 'firebase/firestore';
import { db, auth } from '../config/firebase';

export default function EditMealScreen({ meal, setCurrentScreen }) {
  const [mealName, setMealName] = useState(meal.mealName);
  const [ingredients, setIngredients] = useState(meal.ingredients);
  const [calories, setCalories] = useState(meal.calories.toString());
  const [loading, setLoading] = useState(false);

  const saveChanges = async () => {
    if (!mealName || !ingredients || !calories) {
      return Alert.alert('Error', 'Please fill all fields');
    }
    if (meal.userId !== auth.currentUser.uid) {
      return Alert.alert('Error', 'Not allowed');
    }

    setLoading(true);
    Keyboard.dismiss();

    try {
      await updateDoc(doc(db, 'meals', meal.id), {
        mealName,
        ingredients,
        calories: Number(calories),
      });
      setLoading(false);

      setTimeout(() => {
        Alert.alert('Meal Updated', 'Your meal has been updated!', [
          { text: 'OK', onPress: () => setCurrentScreen('Home') },
        ]);
      }, 50);
    } catch (err) {
      setLoading(false);
      Alert.alert('Error', err.message);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Edit Meal</Text>

      <Text style={styles.label}>Meal Name</Text>
      <TextInput
        style={styles.input}
        value={mealName}
        onChangeText={setMealName}
        placeholder="e.g., Chicken Salad"
        placeholderTextColor="#999"
      />

      <Text style={styles.label}>Ingredients</Text>
      <TextInput
        style={styles.input}
        value={ingredients}
        onChangeText={setIngredients}
        placeholder="e.g., Chicken, Lettuce, Olive Oil"
        placeholderTextColor="#999"
      />

      <Text style={styles.label}>Calories</Text>
      <TextInput
        style={styles.input}
        value={calories}
        onChangeText={setCalories}
        keyboardType="numeric"
        placeholder="e.g., 350"
        placeholderTextColor="#999"
      />

      <TouchableOpacity
        style={[styles.button, { backgroundColor: '#006a4d' }]}
        onPress={saveChanges}
        disabled={loading}
      >
        <Text style={styles.buttonText}>{loading ? 'Saving...' : 'Save Changes'}</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, { backgroundColor: '#ccc', marginTop: 10 }]}
        onPress={() => setCurrentScreen('Home')}
      >
        <Text style={[styles.buttonText, { color: '#333' }]}>Back</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#006a4d',
  },
  label: {
    fontSize: 16,
    marginBottom: 5,
    color: '#333',
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 12,
    marginBottom: 15,
    borderRadius: 8,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
    color: '#333',
  },
  button: {
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
});
