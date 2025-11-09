// create_users.js
const admin = require("firebase-admin");
const fs = require("fs");
const path = require("path");

// Path to the service account key you downloaded
const serviceAccount = require(path.join(__dirname, "serviceAccountKey.json"));

// Initialize app
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const firestore = admin.firestore();
const auth = admin.auth();

async function seedUsers() {
  try {
    const usersPath = path.join(__dirname, "users.json");
    if (!fs.existsSync(usersPath)) {
      console.error("❌ users.json not found. Create it with emails, passwords, and roles.");
      process.exit(1);
    }

    const users = JSON.parse(fs.readFileSync(usersPath, "utf8"));

    for (const u of users) {
      const { email, password, role = "buyer", name = "" } = u;
      if (!email || !password) {
        console.warn("⚠️ Skipping entry with missing email/password:", u);
        continue;
      }

      // Check if user already exists
      let existingUser = null;
      try {
        existingUser = await auth.getUserByEmail(email);
        console.log(`✅ User already exists: ${email}`);
      } catch (err) {
        if (err.code === "auth/user-not-found") {
          existingUser = null;
        } else {
          console.error("Error checking user:", err);
          continue;
        }
      }

      let uid;
      if (existingUser) {
        uid = existingUser.uid;
      } else {
        const created = await auth.createUser({
          email,
          password,
          displayName: name || email.split("@")[0],
        });
        uid = created.uid;
        console.log(`✨ Created user: ${email} (uid: ${uid})`);
      }

      // Write user role to Firestore
      const userRef = firestore.doc(`users/${uid}`);
      await userRef.set(
        {
          email,
          role,
          name,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
        },
        { merge: true }
      );

      console.log(`📝 Set role '${role}' for ${email}`);
    }

    console.log("\n✅ All users processed successfully!");
    process.exit(0);
  } catch (err) {
    console.error("❌ Fatal error:", err);
    process.exit(1);
  }
}

seedUsers();
