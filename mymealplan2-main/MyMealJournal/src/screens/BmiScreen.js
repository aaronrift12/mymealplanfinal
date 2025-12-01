// src/screens/BmiScreen.js
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { auth, db } from "../config/firebase";
import { doc, setDoc } from "firebase/firestore";

export default function BmiScreen({ setCurrentScreen }) {
  const [nickname, setNickname] = useState("");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [loading, setLoading] = useState(false);

  const calculateBMI = () => {
    const h = parseFloat(height) / 100;
    const w = parseFloat(weight);

    if (!h || !w) {
      Alert.alert("Error", "Please enter valid height and weight.");
      return null;
    }

    const bmi = w / (h * h);

    let status = "";
    let dailyCalories = 2000;

    if (bmi < 18.5) {
      status = "Underweight";
      dailyCalories = 2200;
    } else if (bmi < 25) {
      status = "Normal";
      dailyCalories = 2000;
    } else if (bmi < 30) {
      status = "Overweight";
      dailyCalories = 1800;
    } else {
      status = "Obese";
      dailyCalories = 1600;
    }

    return { bmi, status, dailyCalories };
  };

  const handleSubmit = async () => {
    if (!nickname.trim()) {
      Alert.alert("Error", "Please enter a nickname.");
      return;
    }

    const result = calculateBMI();
    if (!result) return;

    setLoading(true);

    try {
      const uid = auth.currentUser?.uid;

      if (!uid) {
        Alert.alert("Error", "User not logged in.");
        setLoading(false);
        return;
      }

      const data = {
        nickname: nickname.trim(),
        height: parseFloat(height),
        weight: parseFloat(weight),
        bmi: result.bmi,
        status: result.status,
        dailyCalories: result.dailyCalories,
      };

      await setDoc(doc(db, "users", uid), data, { merge: true });

      await AsyncStorage.setItem("userBMI", JSON.stringify(data));

      setCurrentScreen("Home");
    } catch (err) {
      Alert.alert("Error", err.message);
    }

    setLoading(false);
  };

  return (
    <View style={styles.container}>
      {/* Header Text */}


      {/* Card */}
      <View style={styles.card}>
        <Text style={styles.title}>Tell us about yourself</Text>

        <Text style={styles.label}>Nickname</Text>
        <TextInput
          style={styles.input}
          value={nickname}
          onChangeText={setNickname}
          placeholder="Enter your nickname"
        />

        <Text style={styles.label}>Height (cm)</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={height}
          onChangeText={setHeight}
        />

        <Text style={styles.label}>Weight (kg)</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={weight}
          onChangeText={setWeight}
        />

        <TouchableOpacity
          style={styles.button}
          onPress={handleSubmit}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? "Saving..." : "Calculate BMI & Continue"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
    padding: 20,
    justifyContent: "center",
  },

  header: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 30,
    color: "#000",
  },

  card: {
    padding: 20,
    backgroundColor: "#fff",
    borderRadius: 15,
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },

  title: {
    fontSize: 22,
    textAlign: "center",
    marginBottom: 20,
    fontWeight: "bold",
    color: "#000",
  },

  label: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 5,
    color: "#333",
  },

  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
    backgroundColor: "#f9f9f9",
  },

  button: {
    backgroundColor: "#006a4d",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },

  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});
