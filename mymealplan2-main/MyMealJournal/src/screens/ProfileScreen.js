import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Image,
  TouchableOpacity,
  Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { auth, db } from "../config/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { sendEmailVerification, reload } from "firebase/auth";

export default function ProfileScreen({ setCurrentScreen }) {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);

  const user = auth.currentUser;

  useEffect(() => {
    if (!user) return;

    setEmailVerified(user.emailVerified);

    const fetchUserData = async () => {
      try {
        const docRef = doc(db, "users", user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) setUserData(docSnap.data());
      } catch (err) {
        Alert.alert("Error", err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [user]);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission required", "Please allow access to your photos.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
      base64: true,
    });

    if (!result.canceled) {
      uploadImage(result.assets[0].base64);
    }
  };

  const uploadImage = async (base64) => {
    if (!user) return;
    setUploading(true);

    try {
      const docRef = doc(db, "users", user.uid);

      await setDoc(
        docRef,
        { profilePic: `data:image/jpeg;base64,${base64}` },
        { merge: true }
      );

      setUserData((prev) => ({
        ...prev,
        profilePic: `data:image/jpeg;base64,${base64}`,
      }));

      Alert.alert("Success", "Profile picture updated!");
    } catch (err) {
      Alert.alert("Upload failed", err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSendVerificationEmail = async () => {
    try {
      if (!user) return;

      await sendEmailVerification(user);
      Alert.alert("Email Sent", "Check your inbox to verify your email.");
    } catch (err) {
      Alert.alert("Error", err.message);
    }
  };

  const refreshVerificationStatus = async () => {
    try {
      if (!user) return;

      await reload(user);
      setEmailVerified(user.emailVerified);

      Alert.alert(
        user.emailVerified ? "Verified" : "Not Verified",
        user.emailVerified
          ? "Your email is now verified!"
          : "Your email is still not verified."
      );
    } catch (err) {
      Alert.alert("Error", err.message);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <Text style={styles.header}>My Meal Journal</Text>

      {/* Card */}
      <View style={styles.card}>
        <Text style={styles.title}>Profile</Text>

        {/* Profile Picture */}
        <TouchableOpacity onPress={pickImage} style={styles.picWrapper}>
          {uploading ? (
            <ActivityIndicator size="large" color="#000" />
          ) : userData?.profilePic ? (
            <Image source={{ uri: userData.profilePic }} style={styles.profilePic} />
          ) : (
            <View style={styles.placeholder}>
              <Text style={{ fontSize: 36 }}>👤</Text>
            </View>
          )}
        </TouchableOpacity>

<Text style={styles.infoText}>Email:</Text>
<Text style={[styles.infoText, { marginBottom: 10 }]}>{user?.email}</Text>
<Text style={styles.infoText}>
  Status: {emailVerified ? "✅ Verified" : "❌ Not Verified"}
</Text>


        {!emailVerified && (
          <>
            <TouchableOpacity style={styles.button} onPress={handleSendVerificationEmail}>
              <Text style={styles.buttonText}>Send Verification Email</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.button} onPress={refreshVerificationStatus}>
              <Text style={styles.buttonText}>Refresh Status</Text>
            </TouchableOpacity>
          </>
        )}

        <Text style={styles.infoText}>Nickname: {userData?.nickname ?? "N/A"}</Text>
        <Text style={styles.infoText}>BMI: {userData?.bmi?.toFixed(1) ?? "N/A"}</Text>
        <Text style={styles.infoText}>
          Height: {userData?.height ?? "N/A"} cm
        </Text>
        <Text style={styles.infoText}>
          Weight: {userData?.weight ?? "N/A"} kg
        </Text>

        <TouchableOpacity
          style={[styles.button, { marginTop: 10 }]}
          onPress={() => setCurrentScreen("Home")}
        >
          <Text style={styles.buttonText}>Back</Text>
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
    alignItems: "center",
  },

  header: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginTop: 30,
    marginBottom: 30,
    color: "#000",
  },

  card: {
    width: "100%",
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
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
  },

  picWrapper: {
    alignItems: "center",
    marginBottom: 20,
  },

  profilePic: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },

  placeholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#eee",
    justifyContent: "center",
    alignItems: "center",
  },

  infoText: {
    fontSize: 16,
    marginBottom: 10,
    color: "#333",
    fontWeight: "500",
  },

  button: {
    backgroundColor: "#006a4d",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 8,
  },

  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});
