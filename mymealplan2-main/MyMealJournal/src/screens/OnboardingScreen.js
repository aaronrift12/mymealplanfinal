import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Image, Button, StyleSheet, ScrollView } from 'react-native';

const vegetableImages = [
  require('../components/veg1.jpg'),
  require('../components/veg2.jpg'),
  require('../components/veg3.jpg'),
  require('../components/veg4.jpg'),
  require('../components/veg5.jpg'),
  require('../components/veg6.jpg'),
  require('../components/veg7.jpg'),
  require('../components/veg8.jpg'),
  require('../components/veg9.jpg'),
];

export default function OnboardingScreen({ setCurrentScreen }) {
  const [selected, setSelected] = useState([]);

  const toggleSelect = (index) => {
    if (selected.includes(index)) {
      setSelected(selected.filter(i => i !== index));
    } else if (selected.length < 3) {
      setSelected([...selected, index]);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.topText}>Let's Start</Text>
      <Text style={styles.title}>Choose your favorite vegetables</Text>
      <Text style={styles.subtitle}>Select up to 3</Text>

      <ScrollView contentContainerStyle={styles.grid}>
        {vegetableImages.map((img, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.imageWrapper,
              selected.includes(index) && styles.selectedImage
            ]}
            onPress={() => toggleSelect(index)}
          >
            <Image source={img} style={styles.image} />
          </TouchableOpacity>
        ))}
      </ScrollView>

      <TouchableOpacity
        style={[styles.nextButton, selected.length === 0 && { backgroundColor: '#ccc' }]}
        disabled={selected.length === 0}
        onPress={() => setCurrentScreen('SignUp')}
      >
        <Text style={styles.nextText}>Next</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    padding: 20, 
    backgroundColor: '#ffffff'
  },
  topText: { 
    fontSize: 16, 
    fontWeight: 'bold', 
    color: '#000'  // UPDATED
  },
  title: { 
    fontSize: 24, 
    fontWeight: 'bold', 
    marginTop: 20, 
    textAlign: 'center',
    color: '#000'  // UPDATED
  },
  subtitle: { 
    fontSize: 16, 
    marginTop: 10, 
    marginBottom: 20, 
    textAlign: 'center', 
    color: '#FFFFFF'  // UPDATED
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  imageWrapper: {
    width: '30%',
    marginBottom: 15,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: 'transparent',
    overflow: 'hidden',
  },
  selectedImage: {
    borderColor: '#006a4d',
  },
  image: { 
    width: '100%', 
    height: 80, 
    resizeMode: 'cover' 
  },
  nextButton: {
    marginTop: 20,
    backgroundColor: '#006a4d', // UPDATED
    paddingVertical: 15,
    borderRadius: 30,
    alignItems: 'center',
  },
  nextText: { 
    color: '#FFFFFF', // UPDATED
    fontSize: 18, 
    fontWeight: 'bold' 
  },
});
