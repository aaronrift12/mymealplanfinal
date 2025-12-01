// src/config/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyBo12Zbef_qNrsmOvwxGveG8ZAvlx-uMQ4",
  authDomain: "mymealjournal-7bcb6.firebaseapp.com",
  projectId: "mymealjournal-7bcb6",
  storageBucket: "mymealjournal-7bcb6.firebasestorage.app",
  messagingSenderId: "342456510876",
  appId: "1:342456510876:web:b3bff75c69092980cf0059",
  measurementId: "G-7JQT48RCXX"
};

// NORMAL — DO NOT USE initializeAuth HERE
const app = initializeApp(firebaseConfig);

// Firebase Services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
