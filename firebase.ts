
import { initializeApp } from "firebase/app";
import { initializeFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyD1gDtUFUc6FxiGlyVLtMk1qf4VtRTzVgc",
  authDomain: "eko27-2c43b.firebaseapp.com",
  projectId: "eko27-2c43b",
  storageBucket: "eko27-2c43b.firebasestorage.app",
  messagingSenderId: "50646695376",
  appId: "1:50646695376:web:8fdf72a071af4aad398dd5",
  measurementId: "G-DPFJR6YD18"
};

const app = initializeApp(firebaseConfig);

// initializeFirestore ishlatiladi va experimentalForceLongPolling yoqiladi
// Bu ba'zi tarmoqlarda (firewall yoki proksi) ulanishdagi 10 soniyalik kutish xatolarini tuzatadi
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
});
