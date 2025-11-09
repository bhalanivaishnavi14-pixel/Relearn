import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-app.js";
import { getAuth, signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-auth.js";
import { getFirestore, doc, getDoc } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-firestore.js";


const firebaseConfig = {
  apiKey: "AIzaSyBxp_EY0W5OEhNODrBFc3g5RifMxh5ZpMc",
  authDomain: "relearn-f64c8.firebaseapp.com",
  projectId: "relearn-f64c8",
  storageBucket: "relearn-f64c8.firebasestorage.app",
  messagingSenderId: "223314947791",
  appId: "1:223314947791:web:199ce886624bc230fbd1ba",
  measurementId: "G-X2182NHSKF"
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();
const storage = firebase.storage();
