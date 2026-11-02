"use client";

import { create } from "zustand";
import {
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User,
} from "firebase/auth";
import { doc, getDoc, setDoc, Timestamp } from "firebase/firestore";
import { auth, db, googleProvider } from "@/lib/firebase/client";

interface UserProfile {
  uid: string;
  email: string;
  name: string;
  baseIncome: number;
  ratios: { needs: number; wants: number; savings: number };
  gamification: {
    currentStreak: number;
    lastEntryDate: Timestamp | null;
    zenScore: number;
  };
  createdAt: Timestamp;
}

interface AuthState {
  user: User | null;
  profile: UserProfile | null;
  isLoading: boolean;
  isOnboarded: boolean;
  error: string | null;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  setProfile: (profile: UserProfile) => void;
  setOnboarded: (value: boolean) => void;
  clearError: () => void;
}

// Module-level so the Firebase listener is registered only once per page load.
let authUnsubscribe: (() => void) | null = null;

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  profile: null,
  isLoading: true,
  isOnboarded: false,
  error: null,

  login: async () => {
    if (!auth || !googleProvider) {
      set({ error: "Firebase not initialized" });
      return;
    }
    try {
      set({ isLoading: true, error: null });
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;

      // Check if user profile exists
      const userDoc = await getDoc(doc(db!, "users", user.uid));
      if (userDoc.exists()) {
        const profileData = userDoc.data() as UserProfile;
        set({
          user,
          profile: profileData,
          isOnboarded: true,
          isLoading: false,
        });
      } else {
        set({
          user,
          profile: null,
          isOnboarded: false,
          isLoading: false,
        });
      }
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : "Login failed";
      set({ error: errMsg, isLoading: false });
    }
  },

  logout: async () => {
    if (!auth) return;
    try {
      await signOut(auth);
      set({ user: null, profile: null, isOnboarded: false });
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : "Logout failed";
      set({ error: errMsg });
    }
  },

  checkAuth: async () => {
    if (authUnsubscribe) return;
    if (!auth) {
      set({ isLoading: false });
      return;
    }
    try {
      authUnsubscribe = onAuthStateChanged(auth, async (user) => {
        if (user) {
          const userDoc = await getDoc(doc(db!, "users", user.uid));
          if (userDoc.exists()) {
            const profileData = userDoc.data() as UserProfile;
            set({
              user,
              profile: profileData,
              isOnboarded: true,
              isLoading: false,
            });
          } else {
            set({ user, profile: null, isOnboarded: false, isLoading: false });
          }
        } else {
          set({ user: null, profile: null, isOnboarded: false, isLoading: false });
        }
      });
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : "Auth check failed";
      set({ error: errMsg, isLoading: false });
    }
  },

  setProfile: (profile) => set({ profile, isOnboarded: true }),
  setOnboarded: (value) => set({ isOnboarded: value }),
  clearError: () => set({ error: null }),
}));
