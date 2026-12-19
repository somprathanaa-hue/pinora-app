import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAxvFXmcEFV4ygmks_PCTkPTYMwf5wGczI",
  authDomain: "pinora-cloud.firebaseapp.com",
  projectId: "pinora-cloud",
  storageBucket: "pinora-cloud.firebasestorage.app",
  messagingSenderId: "1037721982804",
  appId: "1:1037721982804:web:d213802ff28aaf99a5dac1",
  measurementId: "G-VYLQ5TTL8G"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
