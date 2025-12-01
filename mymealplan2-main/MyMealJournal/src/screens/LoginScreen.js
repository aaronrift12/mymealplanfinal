// src/screens/LoginScreen.js
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth, db } from '../config/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import Toast from 'react-native-toast-message';

export default function LoginScreen({ setCurrentScreen }) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const login = async () => {
    if (!identifier || !password) {
      return Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Please fill all fields'
      });
    }

    setLoading(true);

    try {
      let emailToLogin = identifier.trim();

      // Convert username → email
      if (!identifier.includes('@')) {
        const usersRef = collection(db, 'users');
        const q = query(usersRef, where('username', '==', identifier.trim()));
        const snapshot = await getDocs(q);

        if (snapshot.empty) {
          setLoading(false);
          return Toast.show({
            type: 'error',
            text1: 'Login Failed',
            text2: 'Username not found'
          });
        }

        const userData = snapshot.docs[0].data();
        emailToLogin = userData.email;
      }

      await signInWithEmailAndPassword(auth, emailToLogin, password);
      setLoading(false);

      Toast.show({
        type: 'success',
        text1: 'Welcome!',
        text2: 'Login successful',
      });

      setCurrentScreen('Home');

    } catch (err) {
      setLoading(false);
      Toast.show({
        type: 'error',
        text1: 'Login Failed',
        text2: err.message
      });
    }
  };

  return (
    <View style={styles.container}>
      
      {/* Header */}
      <View style={styles.headerWrapper}>
        <Text style={styles.header}>MyMealJournal</Text>
      </View>

      <View style={styles.boxWrapper}>
        <Text style={styles.title}>Login</Text>

        <Text style={styles.label}>Email or Username</Text>
        <TextInput
          style={styles.input}
          value={identifier}
          onChangeText={setIdentifier}
          autoCapitalize="none"
          placeholder="Enter email or username"
          placeholderTextColor="#888"
        />

        <Text style={styles.label}>Password</Text>
        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="Enter password"
          placeholderTextColor="#888"
        />

        {/* Login Button */}
        <TouchableOpacity
          style={[styles.button, loading && { opacity: 0.6 }]}
          onPress={login}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? 'Logging in...' : 'Login'}
          </Text>
        </TouchableOpacity>

        {/* Sign Up */}
        <TouchableOpacity
          onPress={() => setCurrentScreen('SignUp')}
          style={styles.signupLink}
        >
          <Text style={styles.signupText}>No account? Sign Up</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    padding: 20, 
    backgroundColor: '#ffffff',
  },

  headerWrapper: {
    width: '100%',
    marginTop: 40,
    paddingBottom: 15,
    alignItems: 'center',
  },

  header: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000',
  },

  boxWrapper: {
    marginTop: 40,
    backgroundColor: '#fff',
    padding: 25,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 5,
  },

  title: {
    fontSize: 26,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 25,
    color: '#333',
  },

  label: {
    marginBottom: 5,
    color: '#333',
    fontWeight: '600',
  },

  input: {
    backgroundColor: '#f2f2f2',
    padding: 12,
    borderRadius: 10,
    marginBottom: 15,
    fontSize: 16,
    color: '#000',
  },

  button: {
    backgroundColor: '#006a4d',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },

  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },

  signupLink: {
    marginTop: 15,
    alignItems: 'center',
  },

  signupText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '500',
    textDecorationLine: 'underline',
  },
});
