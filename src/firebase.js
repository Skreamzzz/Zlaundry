import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, disableNetwork } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDwqTLHbSA2aviKje7QgF9VqTZ04DGwWWo",
  authDomain: "zlaundry-f9219.firebaseapp.com",
  projectId: "zlaundry-f9219",
  storageBucket: "zlaundry-f9219.firebasestorage.app",
  messagingSenderId: "963616339296",
  appId: "1:963616339296:web:ad8b21ee9a0e3159f75a05",
  measurementId: "G-CH1RKL3LQP"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication
export const auth = getAuth(app);

// Initialize Firestore with persistence disabled
export const db = getFirestore(app);

// Disable offline persistence to avoid state conflicts
if (typeof window !== 'undefined') {
  db.app;  // Ensure db is initialized
}

export default app;
