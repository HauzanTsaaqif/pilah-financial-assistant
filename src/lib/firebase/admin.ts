import admin from "firebase-admin";

const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

const adminConfig = {
  credential: admin.credential.cert({
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: privateKey,
  }),
};

let adminApp: admin.app.App | undefined;

if (!admin.apps.length) {
  try {
    adminApp = admin.initializeApp(adminConfig);
  } catch (error) {
    console.error("Firebase Admin initialization error:", error);
  }
} else {
  adminApp = admin.apps[0] as admin.app.App | undefined;
}

const adminDb = adminApp ? admin.firestore() : null;
const adminAuth = adminApp ? admin.auth() : null;

export { adminDb, adminAuth };
