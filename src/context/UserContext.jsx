import React, { createContext, useContext, useEffect, useState } from 'react';
import { db, isDemoMode } from '../services/firebase';
import { doc, setDoc, onSnapshot } from 'firebase/firestore';
import { useAuth } from './AuthContext';

const UserContext = createContext();

export const useUser = () => useContext(UserContext);

const DEMO_PROFILE = {
  name: 'Alex Rivera (Demo)',
  branch: 'Computer Science',
  skills: ['react', 'javascript', 'html', 'css', 'git', 'tailwind', 'dsa']
};

export const UserProvider = ({ children }) => {
  const { currentUser, isDemo } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) {
      setProfile(null);
      setLoading(false);
      return;
    }

    if (isDemo) {
      setProfile(DEMO_PROFILE);
      setLoading(false);
      return;
    }


    const userDocRef = doc(db, 'users', currentUser.uid);
    
    const unsubscribe = onSnapshot(userDocRef, (docSnap) => {
      if (docSnap.exists()) {
        setProfile(docSnap.data());
      } else {
        setProfile({
          name: currentUser.displayName || '',
          branch: '',
          skills: []
        });
      }
      setLoading(false);
    }, (error) => {
      console.error("Error fetching profile:", error);
      setLoading(false);
    });

    return unsubscribe;
  }, [currentUser]);

  const updateProfile = async (newData) => {
    if (!currentUser) return;
    if (isDemo) {
      setProfile(newData);
      return;
    }

    const userDocRef = doc(db, 'users', currentUser.uid);
    await setDoc(userDocRef, newData, { merge: true });
  };

  const value = {
    profile,
    loading,
    updateProfile,
    isDemo: isDemoMode
  };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
};
