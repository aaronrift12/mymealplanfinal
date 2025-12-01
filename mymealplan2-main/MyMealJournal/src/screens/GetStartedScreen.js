import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';

export default function GetStartedScreen({ setCurrentScreen }) {
  return (
    <View style={styles.container}>
      {/* Illustration */}
      <Image
        source={require('../components/meal_illustration.jpg')} // replace with your image
        style={styles.image}
      />

      {/* Text */}
      <Text style={styles.title}>Welcome to MyMealJournal</Text>
      <Text style={styles.subtitle}>
        Plan your meals, track your nutrition, and reach your health goals effortlessly.
      </Text>

      {/* Get Started Button */}
      <TouchableOpacity
        style={styles.button}
        onPress={() => setCurrentScreen('Onboarding')}
        activeOpacity={0.8}
      >
        <Text style={styles.buttonText}>Get Started</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
    backgroundColor: '#ffffff',
  },
image: {
  width: 250,
  height: 169,
  resizeMode: 'contain',
  marginBottom: 30,
  borderRadius: 25,      // curved corners
  borderWidth: 3,        // thickness of border
  borderColor: '#006a4d' // black border
},

  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000', 
    textAlign: 'center',
    marginBottom: 15,
  },
  subtitle: {
    fontSize: 16,
    color: '#000', 
    textAlign: 'center',
    marginBottom: 40,
    lineHeight: 22,
  },
  button: {
    backgroundColor: '#006a4d',
    paddingVertical: 15,
    paddingHorizontal: 60,
    borderRadius: 50,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 5,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
