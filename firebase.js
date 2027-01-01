import { initializeApp, getApps, getApp } from "firebase/app";
import { getDatabase } from "firebase/database";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyD1Ly7NEZscjllElZc4Ukrwzca79c3q4Jw",
  authDomain: "tenta-district-health-system.firebaseapp.com",
  databaseURL: "https://tenta-district-health-system-default-rtdb.firebaseio.com",
  projectId: "tenta-district-health-system",
  storageBucket: "tenta-district-health-system.firebasestorage.app",
  messagingSenderId: "213115169228",
  appId: "1:213115169228:web:6540252e98cb72561f9569",
  measurementId: "G-L2TM5T8LYQ"
};

const app = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const database = getDatabase(app);

export default app;
