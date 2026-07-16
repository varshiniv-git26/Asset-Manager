import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  User, 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut as firebaseSignOut 
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from '@/lib/firebase';

interface AuthContextType {
  user: User | { uid: string; displayName: string; email: string; photoURL: string | null } | null;
  loading: boolean;
  isAdmin: boolean;
  signIn: (email: string, pass: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInWithPhone: (phone: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthContextType['user']>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isFirebaseConfigured && auth) {
      const unsubscribe = onAuthStateChanged(auth, (u) => {
        setUser(u);
        setLoading(false);
      });
      return () => unsubscribe();
    } else {
      // Fallback demo user
      const stored = localStorage.getItem('demo_user');
      if (stored) {
        setUser(JSON.parse(stored));
      }
      setLoading(false);
      return undefined;
    }
  }, []);

  const isAdmin = user?.email === 'admin@smartroute.ai';

  const signIn = async (email: string, pass: string) => {
    if (isFirebaseConfigured && auth) {
      await signInWithEmailAndPassword(auth, email, pass);
    } else {
      const demoUser = { uid: 'demo-user', displayName: 'Demo User', email, photoURL: null };
      localStorage.setItem('demo_user', JSON.stringify(demoUser));
      setUser(demoUser);
    }
  };

  const signInWithGoogle = async () => {
    if (isFirebaseConfigured && auth) {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } else {
      const demoUser = { uid: 'demo-google', displayName: 'Google User', email: 'google@smartroute.ai', photoURL: null };
      localStorage.setItem('demo_user', JSON.stringify(demoUser));
      setUser(demoUser);
    }
  };

  const signInWithPhone = async (phone: string) => {
    // Mock implementation for demo
    const demoUser = { uid: 'demo-phone', displayName: 'Phone User', email: `${phone}@smartroute.ai`, photoURL: null };
    localStorage.setItem('demo_user', JSON.stringify(demoUser));
    setUser(demoUser);
  };

  const signOut = async () => {
    if (isFirebaseConfigured && auth) {
      await firebaseSignOut(auth);
    } else {
      localStorage.removeItem('demo_user');
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, isAdmin, signIn, signInWithGoogle, signInWithPhone, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
