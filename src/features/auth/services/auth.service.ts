import { auth, googleProvider } from "@/config/firebase";
import { onAuthStateChanged, signInWithPopup, signOut, type User } from "firebase/auth";

export const signInWithGoogle = () => signInWithPopup(auth, googleProvider);

export const signOutUser = () => signOut(auth);

export const subscribeToAuth = (callback: (user: User | null) => void) =>
  onAuthStateChanged(auth, callback);
