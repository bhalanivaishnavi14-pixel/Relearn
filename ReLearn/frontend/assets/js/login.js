import { auth } from "./firebase.js";
import { signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-auth.js";

const form = document.getElementById("loginForm");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Role-based redirection
    if (email === "admin@relearn.com") {
      window.location.href = "../admin_homepage.html";
    } else if (email === "seller@relearn.com") {
      window.location.href = "../seller_homepage.html";
    } else if (email === "buyer1@relearn.com" || email === "buyer2@relearn.com") {
      window.location.href = "../buyer_homepage.html";
    } else {
      window.location.href = "../frontend/index.html";
    }

  } catch (error) {
    alert("Login failed: " + error.message);
  }
});
