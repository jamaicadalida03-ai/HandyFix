import { onAuthStateChanged, User } from "firebase/auth";
import { auth } from "./firebaseConfig";

export const checkAuthState = (callback: (user: User | null) => void) => {
  const unsubscribe = onAuthStateChanged(auth, (user) => {
    callback(user);
  });

  return unsubscribe;
};
