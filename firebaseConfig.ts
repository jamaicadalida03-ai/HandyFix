import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';


const firebaseConfig = {
  apiKey: "AIzaSyAKpjuhThNac3fItzwuyiWAPiyXGOv7als",
  authDomain: "handyfix-34788.firebaseapp.com",
  projectId: "handyfix-34788",
  storageBucket: "handyfix-34788.firebasestorage.app",
  messagingSenderId: "1016949406609",
  appId: "1:1016949406609:web:9c2060cb73c2917e5ff830",
  measurementId: "G-JD789G9HS0",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
