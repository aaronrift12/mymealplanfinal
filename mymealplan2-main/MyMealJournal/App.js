import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import OnboardingScreen from './src/screens/OnboardingScreen';
import GetStartedScreen from './src/screens/GetStartedScreen';
import BmiScreen from './src/screens/BmiScreen';
import SignUpScreen from './src/screens/SignUpScreen';
import LoginScreen from './src/screens/LoginScreen';
import HomeScreen from './src/screens/HomeScreen';
import AddMealScreen from './src/screens/AddMealScreen';
import EditMealScreen from './src/screens/EditMealScreen';
import ProfileScreen from './src/screens/ProfileScreen';

import { auth } from './src/config/firebase';
import { onAuthStateChanged } from 'firebase/auth';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('Loading');
  const [user, setUser] = useState(null);
  const [selectedMeal, setSelectedMeal] = useState(null);
  const [selectedMealType, setSelectedMealType] = useState(null);

  useEffect(() => {
    const init = async () => {
      const unsubscribe = onAuthStateChanged(auth, async (u) => {
        setUser(u);

        // 1. If user is authenticated, go straight to Home
        if (u) {
          setCurrentScreen('Home');
          return;
        }

        // 2. If user is not authenticated, check if they are a first-time user
        const alreadyStarted = await AsyncStorage.getItem('alreadyStarted');

        if (!alreadyStarted) {
          // If first time, start the flow at GetStarted
          setCurrentScreen('GetStarted');
        } else {
          // If existing user (but logged out), prompt them to log in
          setCurrentScreen('Login');
        }
      });

      return () => unsubscribe();
    };

    init();
  }, []);

  if (currentScreen === 'Loading') {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  // NOTE: This screen is now skipped during initial load for first-time users, 
  // who go directly to 'GetStarted' to follow the new desired flow.
  if (currentScreen === 'Onboarding') {
    return <OnboardingScreen setCurrentScreen={setCurrentScreen} />;
  }

  if (currentScreen === 'GetStarted') {
    return (
      <GetStartedScreen
        setCurrentScreen={(screen) => {
          setCurrentScreen(screen);
          // Set alreadyStarted flag when moving past GetStarted/Bmi setup
          if (screen === 'Bmi') AsyncStorage.setItem('alreadyStarted', 'true');
        }}
      />
    );
  }

  if (currentScreen === 'Bmi')
    return <BmiScreen setCurrentScreen={setCurrentScreen} />;

  if (currentScreen === 'SignUp')
    return <SignUpScreen setCurrentScreen={setCurrentScreen} />;

  if (currentScreen === 'Login')
    return <LoginScreen setCurrentScreen={setCurrentScreen} />;

  if (currentScreen === 'Home')
    return (
      <HomeScreen
        setCurrentScreen={setCurrentScreen}
        setSelectedMeal={setSelectedMeal}
        setSelectedMealType={setSelectedMealType}
      />
    );

  if (currentScreen === 'AddMeal')
    return (
      <AddMealScreen
        setCurrentScreen={setCurrentScreen}
        selectedMealType={selectedMealType}
      />
    );

  if (currentScreen === 'EditMeal')
    return (
      <EditMealScreen
        meal={selectedMeal}
        setCurrentScreen={setCurrentScreen}
      />
    );

  if (currentScreen === 'Profile')
    return <ProfileScreen setCurrentScreen={setCurrentScreen} />;

  return null;
}