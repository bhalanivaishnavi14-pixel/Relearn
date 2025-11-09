// assets/js/signup.js
import { auth, db, createUserWithEmailAndPassword, setDoc } from "./firebase.js";

const signupForm = document.getElementById("signupForm");

signupForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = signupForm.email.value;
    const password = signupForm.password.value;

    try {
        // Create user in Firebase Auth
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const uid = userCredential.user.uid;

        // Save user info in Firestore with default role "buyer"
        await setDoc(doc(db, "users", uid), {
            email: email,
            role: "buyer",
            createdAt: new Date()
        });

        alert("Account created successfully! You can now log in.");
        window.location = "login.html";

    } catch (error) {
        console.error(error);
        alert(error.message);
    }
});
