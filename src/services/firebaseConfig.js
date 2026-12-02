import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyCgU2RznWD6IH4lTTbVpi5E5YavfJAPbKc',
  authDomain: 'myrecipebook-6177b.firebaseapp.com',
  projectId: 'myrecipebook-6177b',
  storageBucket: 'myrecipebook-6177b.firebasestorage.app',
  messagingSenderId: '524317167921',
  appId: '1:524317167921:web:d4ded79129961283e72010',
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);