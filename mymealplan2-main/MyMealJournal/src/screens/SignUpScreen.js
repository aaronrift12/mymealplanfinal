// src/screens/SignUpScreen.js
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Keyboard } from 'react-native';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth, db } from '../config/firebase';
import { setDoc, doc } from 'firebase/firestore';
import Toast from 'react-native-toast-message';

export default function SignUpScreen({ setCurrentScreen }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);

  const signUp = async () => {
    if (!email || !password || !username) {
      return Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Please fill all fields'
      });
    }

    setLoading(true);
    Keyboard.dismiss();

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
      const uid = userCredential.user.uid;

      await setDoc(doc(db, 'users', uid), {
        email: email.trim(),
        username: username.trim(),
        bmi: null,
        dailyCalories: null,
        createdAt: new Date()
      });

      setLoading(false);

      Toast.show({
        type: 'success',
        text1: 'Account Created',
        text2: 'You are now logged in!',
      });

      setCurrentScreen('Bmi');

    } catch (err) {
      setLoading(false);
      Toast.show({ type: 'error', text1: 'Sign Up Failed', text2: err.message });
    }
  };

  return (
    <View style={styles.container}>

      {/* HEADER (same as LoginScreen) */}
      <Text style={styles.header}>MyMealJournal</Text>

      {/* CARD VIEW */}
      <View style={styles.card}>

        <Text style={styles.title}>Create an Account</Text>

        <Text style={styles.label}>Username</Text>
        <TextInput 
          style={styles.input}
          value={username}
          onChangeText={setUsername}
          placeholder="Enter username"
          placeholderTextColor="#777"
        />

        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="Enter email"
          placeholderTextColor="#777"
        />

        <Text style={styles.label}>Password</Text>
        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="Enter password"
          placeholderTextColor="#777"
        />

        <TouchableOpacity 
          style={styles.button}
          onPress={signUp}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? 'Creating...' : 'Sign Up'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setCurrentScreen('Login')}>
          <Text style={styles.switchText}>Already have an account? Login</Text>
        </TouchableOpacity>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#FFFFFF',
    paddingTop: 50,
    paddingHorizontal: 20,
  },

  /* Same header style as LoginScreen */
  header: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#000',
    textAlign: 'center',
    marginBottom: 20,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 25,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },

  /* Same title style as LoginScreen */
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 25,
    textAlign: 'center',
  },

  /* Same label weight/color as LoginScreen */
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 5,
  },

  /* Same input styling as LoginScreen */
  input: {
    borderWidth: 1.5,
    borderColor: '#000',
    padding: 12,
    borderRadius: 12,
    marginBottom: 18,
    backgroundColor: '#FFF',
    color: '#000',
    fontSize: 16,
  },

  /* Same button style as LoginScreen */
  button: {
    backgroundColor: '#006A4D',
    paddingVertical: 15,
    borderRadius: 25,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 20,
  },

  /* Same button text as LoginScreen */
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },

  /* Same link text as LoginScreen */
  switchText: {
    fontSize: 15,
    color: '#006A4D',
    textAlign: 'center',
    marginTop: 5,
    fontWeight: '600',
  },
});
