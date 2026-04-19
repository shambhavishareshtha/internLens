import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth, isDemoMode } from '../services/firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(isDemoMode);

  useEffect(() => {
    // Initial Auth State Hook
    let unsubscribe;

    if (isDemo) {
      // In Demo Mode, we simulate a logged-in user if no specific logout has happened
      const demoUser = {
        uid: 'demo-user-123',
        email: 'demo@internlens.com',
        displayName: 'Demo Navigator'
      };
      setCurrentUser(demoUser);
      setLoading(false);
    } else {
      unsubscribe = onAuthStateChanged(auth, (user) => {
        setCurrentUser(user);
        setLoading(false);
      });
    }

    return () => unsubscribe && unsubscribe();
  }, [isDemo]);

  const logout = async () => {
    if (isDemo) {
      // In demo mode, "logout" means disabling the demo flag for this session
      setIsDemo(false);
      setCurrentUser(null);
    } else {
      await signOut(auth);
    }
  };

  const loginDemo = () => {
     setIsDemo(true);
  };

  const value = {
    currentUser,
    loading,
    isDemo,
    logout,
    loginDemo
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
