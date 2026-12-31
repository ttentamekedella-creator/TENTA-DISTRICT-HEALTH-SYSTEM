import { initializeApp, getApps, getApp } from "firebase/app";
import { getDatabase } from "firebase/database";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyD1Ly7NEZscjllElZc4Ukrwzca79c3q4Jw",
  authDomain: "tenta-district-health-system.firebaseapp.com",
  databaseURL: "https://tenta-district-health-system-default-rtdb.firebaseio.com",
  projectId: "tenta-district-health-system",
  storageBucket: "tenta-district-health-system.firebasestorage.app",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const database = getDatabase(app);
export default app;
