// Import Firebase modules
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-storage.js";

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyBxp_EY0W5OEhNODrBFc3g5RifMxh5ZpMc",
  authDomain: "relearn-f64c8.firebaseapp.com",
  projectId: "relearn-f64c8",
  storageBucket: "relearn-f64c8.appspot.com",
  messagingSenderId: "223314947791",
  appId: "1:223314947791:web:199ce886624bc230fbd1ba",
  measurementId: "G-X2182NHSKF"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { auth, db, storage };
