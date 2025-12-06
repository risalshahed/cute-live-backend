
// import admin from 'firebase-admin';
// import { readFileSync } from 'fs';
// import path from 'path';
// import { fileURLToPath } from 'url';

// // ESM-compatible __dirname
// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);

// // Absolute path to service account JSON file
// const serviceAccountPath = path.join(__dirname, './serviceKy.json');

// // Read and parse the service account key
// const serviceAccount = JSON.parse(readFileSync(serviceAccountPath, 'utf8'));

// // Initialize Firebase Admin
// if (!admin.apps.length) {
//   admin.initializeApp({
//     credential: admin.credential.cert(serviceAccount),
//   });
// }

// export const db = admin.firestore();
// export default admin;



// src/app/config/firebase.admin.js
import admin from "firebase-admin";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

// Make sure the env variable exists
if (!process.env.SERVICE_KEY_FIREBASE) {
  throw new Error("SERVICE_KEY_FIREBASE is not defined in .env!");
}

// Decode Base64 and parse JSON
const serviceAccount = JSON.parse(
  Buffer.from(process.env.SERVICE_KEY_FIREBASE, "base64").toString("utf-8")
);

// Initialize Firebase Admin only once
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

export const db = admin.firestore();
export default admin;
