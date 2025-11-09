// /assets/js/setupUsers.js
import { db } from "./firebase.js"; // relative path from this file
import { collection, addDoc } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-firestore.js";

async function addExampleUsers() {
  console.log("🔥 Starting user creation...");

  const usersRef = collection(db, "users");

  const fakeUsers = [
    { email: "admin@relearn.com", role: "admin" },
    { email: "seller@relearn.com", role: "seller" },
    { email: "buyer@relearn.com", role: "buyer" }
  ];

  try {
    for (const user of fakeUsers) {
      await addDoc(usersRef, user);
      console.log(`✅ Added user: ${user.email} (${user.role})`);
    }
    alert("✅ Example users added successfully! Check Firestore.");
  } catch (error) {
    console.error("❌ Error adding users:", error);
    alert("❌ Error adding users. Check console for details.");
  }
}

// Run automatically
addExampleUsers();

