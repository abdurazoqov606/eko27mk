
import { initializeApp } from "firebase/app";
import { initializeFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyC7RBsfpLUKbUC3RKAxxVmAcaLb4_ZraQs",
  authDomain: "eko27m.firebaseapp.com",
  databaseURL: "https://eko27m-default-rtdb.firebaseio.com",
  projectId: "eko27m",
  storageBucket: "eko27m.firebasestorage.app",
  messagingSenderId: "1006119432236",
  appId: "1:1006119432236:web:5b567eb62f503a45712189",
  measurementId: "G-XY1QYQ6XX2"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
});
