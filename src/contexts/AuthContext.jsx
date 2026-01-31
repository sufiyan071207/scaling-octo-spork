import { createContext, useContext, useEffect, useState } from "react";
import { auth } from "../lib/firebase";
import {
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  signOut
} from "firebase/auth";

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Mock user for development without real Firebase Auth credentials
  // set to false to test real auth
  const USE_MOCK_AUTH = true;

  useEffect(() => {
    if (USE_MOCK_AUTH) {
        setCurrentUser({
            uid: "test-user-123",
            email: "test@example.com",
            displayName: "Test User",
            photoURL: "https://via.placeholder.com/150"
        });
        setLoading(false);
        return;
    }

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const login = () => {
    if (USE_MOCK_AUTH) return Promise.resolve();
    const provider = new GoogleAuthProvider();
    return signInWithPopup(auth, provider);
  };

  const logout = () => {
    if (USE_MOCK_AUTH) {
        // setCurrentUser(null); // Keep logged in for demo purposes or handle state
        console.log("Mock logout");
        return Promise.resolve();
    }
    return signOut(auth);
  };

  const value = {
    currentUser,
    login,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
