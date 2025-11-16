// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCUdzRmdTrVC8Z2QMCu0MaPpKK-dlpReuI",
  authDomain: "nextinternships-f377a.firebaseapp.com",
  projectId: "nextinternships-f377a",
  storageBucket: "nextinternships-f377a.firebasestorage.app",
  messagingSenderId: "3606481459",
  appId: "1:3606481459:web:a5cb77999bcd37319f3146",
  measurementId: "G-N7MBCS15N4"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export default app;
