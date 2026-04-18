import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, enableIndexedDbPersistence } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDjpTZurEqSHkWW8iY9l4Fm0EWmyZDM-PI",
  authDomain: "smart-exam-system-718b1.firebaseapp.com",
  projectId: "smart-exam-system-718b1",
  storageBucket: "smart-exam-system-718b1.appspot.com",
  messagingSenderId: "886117257767",
  appId: "1:886117257767:web:d5395415fe36d72ac37402",
  measurementId: "G-XBB49Q52RR"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

// Enable offline persistence so the app works even with brief connectivity issues
enableIndexedDbPersistence(db).catch((err) => {
  if (err.code === 'failed-precondition') {
    console.warn('Firestore persistence failed: multiple tabs open');
  } else if (err.code === 'unimplemented') {
    console.warn('Firestore persistence not supported in this browser');
  }
});

export default app;
