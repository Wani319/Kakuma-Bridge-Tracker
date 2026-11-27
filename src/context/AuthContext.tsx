import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import { createOrEnsureAdminProfile } from '../lib/firestoreService';
import { SUPER_ADMIN_EMAIL } from '../lib/validation';
import type { AdminProfile } from '../types';

interface AuthContextValue {
  user: User | null;
  adminProfile: AdminProfile | null;
  authReady: boolean;
  profileLoading: boolean;
  isSuperAdmin: boolean;
  isActiveAdmin: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [adminProfile, setAdminProfile] = useState<AdminProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (!firebaseUser) {
        setAdminProfile(null);
        setProfileLoading(false);
      } else {
        setProfileLoading(true);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!authReady || !user) return;

    const path = `admins/${user.uid}`;
    let creating = false;

    const unsubscribe = onSnapshot(
      doc(db, 'admins', user.uid),
      async (snapshot) => {
        if (!snapshot.exists()) {
          if (!creating && user.email) {
            creating = true;
            try {
              await createOrEnsureAdminProfile({
                uid: user.uid,
                email: user.email,
                displayName: user.displayName || '',
              });
            } catch (err) {
              setAuthError(
                err instanceof Error ? err.message : 'Unable to initialize admin profile.',
              );
              setProfileLoading(false);
            }
          } else {
            setAdminProfile(null);
            setProfileLoading(false);
          }
          return;
        }
        setAdminProfile(snapshot.data() as AdminProfile);
        setProfileLoading(false);
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, path);
      },
    );

    return () => unsubscribe();
  }, [authReady, user]);

  const signInWithGoogle = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Sign-in failed.';
      setAuthError(msg);
    }
  };

  const logout = async () => {
    setAuthError(null);
    await signOut(auth);
  };

  const isSuperAdmin = Boolean(
    user?.email &&
      user.emailVerified &&
      user.email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase(),
  );

  const isActiveAdmin = Boolean(
    user?.emailVerified &&
      (isSuperAdmin || adminProfile?.status === 'active'),
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        adminProfile,
        authReady,
        profileLoading,
        isSuperAdmin,
        isActiveAdmin,
        authError,
        signInWithGoogle,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
