import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";

export const FIREBASE_PROJECT_ID = "project-f2a346fd-8927-4d0e-91a";

export const firebaseConfig = {
  apiKey: "AIzaSyBAd-_wB7MgIYYsiEI14r4CYH-iOqeE4gE",
  authDomain: "project-f2a346fd-8927-4d0e-91a.firebaseapp.com",
  projectId: FIREBASE_PROJECT_ID,
  storageBucket: "project-f2a346fd-8927-4d0e-91a.firebasestorage.app",
  messagingSenderId: "459281082849",
  appId: "1:459281082849:web:6755a1cd3e744a74888aa0",
  measurementId: "G-KVJ4357C5Z",
};

export function getFirebaseApp(): FirebaseApp {
  return !getApps().length ? initializeApp(firebaseConfig) : getApp();
}

export async function initFirebaseAnalytics() {
  if (typeof window === "undefined") return null;
  try {
    const { getAnalytics, isSupported } = await import("firebase/analytics");
    if (await isSupported()) {
      return getAnalytics(getFirebaseApp());
    }
  } catch {
    // Analytics unsupported or blocked in browser — ignore cleanly
  }
  return null;
}
