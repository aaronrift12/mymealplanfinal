import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert, ScrollView } from 'react-native';
import { doc, updateDoc } from 'firebase/firestore';
import { db, auth } from '../config/firebase';

export default function EditMealScreen({ meal, setCurrentScreen, refreshMeals }) {
  const [mealName, setMealName] = useState(meal.mealName);
  const [ingredients, setIngredients] = useState(meal.ingredients);
  const [calories, setCalories] = useState(meal.calories.toString());
  const [loading, setLoading] = useState(false);

  const saveChanges = async () => {
    if (!mealName || !ingredients || !calories) {
      return Alert.alert('Error', 'Please fill all fields');
    }

    if (meal.userId !== auth.currentUser.uid) {
      return Alert.alert('Error', 'You are not allowed to edit this meal');
    }

    setLoading(true);
    try {
      await updateDoc(doc(db, 'meals', meal.id), {
        mealName,
        ingredients,
        calories: Number(calories),
      });
      setLoading(false);
      Alert.alert('Success', 'Meal updated!');
      refreshMeals(); // re-fetch meals in HomeScreen
      setCurrentScreen('Home'); // go back to Home
    } catch (err) {
      setLoading(false);
      Alert.alert('Error', err.message);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Edit Meal</Text>

      <Text>Meal Name</Text>
      <TextInput
        style={styles.input}
        value={mealName}
        onChangeText={setMealName}
      />

      <Text>Ingredients</Text>
      <TextInput
        style={styles.input}
        value={ingredients}
        onChangeText={setIngredients}
      />

      <Text>Calories</Text>
      <TextInput
        style={styles.input}
        value={calories}
        onChangeText={setCalories}
        keyboardType="numeric"
      />

      <Button
        title={loading ? 'Saving...' : 'Save Changes'}
        onPress={saveChanges}
        disabled={loading}
      />

      <Button title="Cancel" onPress={() => setCurrentScreen('Home')} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    marginBottom: 15,
    borderRadius: 5,
  },
});
