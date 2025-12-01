import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Keyboard } from 'react-native';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../config/firebase';
import Toast from 'react-native-toast-message';
import { Ionicons } from '@expo/vector-icons';

export default function AddMealScreen({ setCurrentScreen, selectedMealType }) {
  const [mealName, setMealName] = useState('');
  const [ingredients, setIngredients] = useState('');
  const [calories, setCalories] = useState('');
  const [loading, setLoading] = useState(false);

  const mealType = selectedMealType || 'Breakfast';

  const saveMeal = async () => {
    if (!mealName || !ingredients || !calories) {
      return Toast.show({ type: 'error', text1: 'Error', text2: 'Please fill all fields' });
    }
    if (!auth.currentUser) {
      return Toast.show({ type: 'error', text1: 'Error', text2: 'You must be logged in' });
    }

    setLoading(true);
    Keyboard.dismiss();

    try {
      await addDoc(collection(db, 'meals'), {
        mealName,
        ingredients,
        calories: Number(calories),
        image: '',
        mealType,
        createdAt: serverTimestamp(),
        userId: auth.currentUser.uid,
      });

      setLoading(false);
      setCurrentScreen('Home');
      Toast.show({
        type: 'success',
        text1: 'Saved Meal',
        text2: 'Your meal has been saved!',
        position: 'bottom',
        visibilityTime: 2000,
      });
    } catch (err) {
      setLoading(false);
      Toast.show({ type: 'error', text1: 'Error', text2: err.message });
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      {/* Back Button */}
      <TouchableOpacity style={styles.backButton} onPress={() => setCurrentScreen('Home')}>
        <Ionicons name="arrow-back" size={24} color="#333" />
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>

      <Text style={styles.header}>Add New Meal</Text>
      <Text style={styles.subHeader}>Meal Type: {mealType}</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Meal Name</Text>
        <TextInput
          style={styles.input}
          value={mealName}
          onChangeText={setMealName}
          placeholder="e.g., Chicken Salad"
        />

        <Text style={styles.label}>Ingredients</Text>
        <TextInput
          style={styles.input}
          value={ingredients}
          onChangeText={setIngredients}
          placeholder="e.g., Chicken, Lettuce, Olive Oil"
        />

        <Text style={styles.label}>Calories</Text>
        <TextInput
          style={styles.input}
          value={calories}
          onChangeText={setCalories}
          placeholder="e.g., 350"
          keyboardType="numeric"
        />

        <TouchableOpacity
          style={[styles.button, loading && { opacity: 0.7 }]}
          onPress={saveMeal}
          disabled={loading}
        >
          <Text style={styles.buttonText}>{loading ? 'Saving...' : 'Save Meal'}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: '#fff',
    alignItems: 'center',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginBottom: 15,
  },
  backText: {
    fontSize: 16,
    color: '#333',
    marginLeft: 5,
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
    textAlign: 'center',
  },
  subHeader: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
    textAlign: 'center',
  },
  card: {
    width: '100%',
    backgroundColor: '#f9f9f9',
    borderRadius: 15,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 12,
    padding: 12,
    marginBottom: 15,
    backgroundColor: '#fff',
  },
  button: {
    backgroundColor: '#006a4d',
    paddingVertical: 15,
    borderRadius: 50,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
