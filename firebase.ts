import { initializeApp } from "firebase/app"
import { getAuth } from "firebase/auth"
import { getFirestore } from "firebase/firestore"

const firebaseConfig = {
  apiKey: "AIzaSyAWT98t8sbImYtH0GAS_dqaKkaNvR7XxSs",
  authDomain: "cookify-a624f.firebaseapp.com",
  projectId: "cookify-a624f",
  storageBucket: "cookify-a624f.firebasestorage.app",
  messagingSenderId: "255444554178",
  appId: "1:255444554178:web:75c26888ca6af74a5a465b",
  measurementId: "G-GTPT3P21T0"
}

const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const db = getFirestore(app)