// assets/js/auth.js
import { auth, db } from "./firebase.js";
import { signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-auth.js";
import { getDoc, doc } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-firestore.js";

const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = loginForm.email.value;
  const password = loginForm.password.value;

  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const uid = userCredential.user.uid;

    const userDoc = await getDoc(doc(db, "users", uid));
    if (!userDoc.exists()) throw new Error("User role not found");

    const role = userDoc.data().role;

    // Redirect based on role
    if (role === "admin") {
      window.location = "admin_dashboard.html";
    } else if (role === "seller") {
      window.location = "seller_dashboard.html";
    } else {
      window.location = "buyer_dashboard.html";
    }

  } catch (error) {
    console.error(error);
    alert(error.message);
  }
});
