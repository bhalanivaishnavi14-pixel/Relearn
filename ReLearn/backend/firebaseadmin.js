// firebase-admin-config.js
import admin from 'firebase-admin';
import dotenv from 'dotenv';
import fs from 'fs';

dotenv.config();

if (!admin.apps.length) {
  // Provide path to service account JSON via env variable FIREBASE_SERVICE_ACCOUNT_PATH
  const saPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
  if (!saPath || !fs.existsSync(saPath)) {
    console.error('ERROR: Set FIREBASE_SERVICE_ACCOUNT_PATH env var to your service account JSON file path.');
    process.exit(1);
  }
  const serviceAccount = JSON.parse(fs.readFileSync(saPath, 'utf8'));
  admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
}

export const adminAuth = admin.auth();
export const adminDb = admin.firestore();
export default admin;
