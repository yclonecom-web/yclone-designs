import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import {
    getFirestore, initializeFirestore, persistentLocalCache, persistentMultipleTabManager,
    collection, getDocs, getDoc, addDoc, updateDoc, deleteDoc, doc, query, orderBy, limit, where, Timestamp, setDoc, startAfter
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import {
    getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyDdwg7_5RHfZPVobrwu_Fm9Jf5VP2Ozwhk",
  authDomain: "yclone-portfolio.firebaseapp.com",
  projectId: "yclone-portfolio",
  messagingSenderId: "1089517858088",
  appId: "1:1089517858088:web:872d10b50e1178d03e341d"
};

const app = initializeApp(firebaseConfig);

// Auto-detect long polling keeps Firestore working on networks that block streaming connections.
// The local cache makes repeat visits instant and lets pages still show content when offline.
let database;
try {
  database = initializeFirestore(app, {
    experimentalAutoDetectLongPolling: true,
    localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() })
  });
} catch (e) {
  console.warn('Firestore cache unavailable, using defaults', e);
  database = getFirestore(app);
}
export const db = database;
export const auth = getAuth(app);

export {
    collection, getDocs, getDoc, addDoc, updateDoc, deleteDoc, doc, query, orderBy, limit, where,
    Timestamp, setDoc, startAfter, signInWithEmailAndPassword, onAuthStateChanged, signOut
};
