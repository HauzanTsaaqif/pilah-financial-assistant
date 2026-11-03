"use client";

import { create } from "zustand";
import {
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User,
} from "firebase/auth";
import { doc, getDoc, getDocFromCache, type DocumentData } from "firebase/firestore";
import { auth, db, googleProvider } from "@/lib/firebase/client";
import { DEFAULT_RATIOS } from "@/lib/budget";
import type { UserProfile } from "@/lib/types";

export type { UserProfile } from "@/lib/types";

interface AuthState {
  user: User | null;
  profile: UserProfile | null;
  isLoading: boolean;
  isOnboarded: boolean;
  /** The profile could not be read (offline with an empty cache). Never treated as "not onboarded". */
  profileError: boolean;
  error: string | null;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  retryProfile: () => Promise<void>;
  setProfile: (profile: UserProfile) => void;
  /** Merges fields into the in-memory profile (the Firestore write is done by the caller). */
  patchProfile: (patch: Partial<UserProfile>) => void;
  setOnboarded: (value: boolean) => void;
  clearError: () => void;
}

// Module-level so the Firebase listener is registered only once per page load.
let authUnsubscribe: (() => void) | null = null;

/** Fills defaults so older documents (first version) keep working. */
function normalize(uid: string, data: DocumentData): UserProfile {
  return {
    uid,
    email: data.email ?? "",
    name: data.name ?? "Pengguna",
    baseIncome: Number(data.baseIncome) || 0,
    ratios: data.ratios ?? DEFAULT_RATIOS,
    gamification: {
      currentStreak: data.gamification?.currentStreak ?? 0,
      longestStreak: data.gamification?.longestStreak,
      lastEntryDay: data.gamification?.lastEntryDay ?? null,
    },
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
    lastBackupAt: data.lastBackupAt,
  };
}

type Resolved = { profile: UserProfile | null; failed: boolean };

/**
 * Cache first (instant, works offline), then a quiet refresh from the server.
 * `failed` means "could not tell", which must never send an existing user to onboarding.
 */
async function resolveProfile(
  uid: string,
  onRefresh: (p: UserProfile) => void
): Promise<Resolved> {
  const ref = doc(db!, "users", uid);

  try {
    const cached = await getDocFromCache(ref);
    if (cached.exists()) {
      void getDoc(ref)
        .then((fresh) => fresh.exists() && onRefresh(normalize(uid, fresh.data())))
        .catch(() => {});
      return { profile: normalize(uid, cached.data()), failed: false };
    }
  } catch {
    /* not cached yet */
  }

  try {
    const snap = await getDoc(ref);
    return { profile: snap.exists() ? normalize(uid, snap.data()) : null, failed: false };
  } catch {
    return { profile: null, failed: true };
  }
}

export const useAuthStore = create<AuthState>((set, get) => {
  const apply = async (user: User) => {
    const { profile, failed } = await resolveProfile(user.uid, (fresh) => {
      if (get().user?.uid === user.uid) set({ profile: fresh });
    });
    set({
      user,
      profile,
      isOnboarded: profile !== null,
      profileError: failed,
      isLoading: false,
    });
  };

  return {
    user: null,
    profile: null,
    isLoading: true,
    isOnboarded: false,
    profileError: false,
    error: null,

    login: async () => {
      if (!auth || !googleProvider) {
        set({ error: "Firebase not initialized" });
        return;
      }
      try {
        set({ isLoading: true, error: null });
        const result = await signInWithPopup(auth, googleProvider);
        await apply(result.user);
      } catch (error: unknown) {
        const errMsg = error instanceof Error ? error.message : "Login failed";
        set({ error: errMsg, isLoading: false });
      }
    },

    logout: async () => {
      if (!auth) return;
      try {
        await signOut(auth);
        set({ user: null, profile: null, isOnboarded: false, profileError: false });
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
            await apply(user);
          } else {
            set({ user: null, profile: null, isOnboarded: false, profileError: false, isLoading: false });
          }
        });
      } catch (error: unknown) {
        const errMsg = error instanceof Error ? error.message : "Auth check failed";
        set({ error: errMsg, isLoading: false });
      }
    },

    retryProfile: async () => {
      const user = get().user;
      if (!user) return;
      set({ isLoading: true });
      await apply(user);
    },

    setProfile: (profile) => set({ profile, isOnboarded: true, profileError: false }),
    patchProfile: (patch) => {
      const current = get().profile;
      if (current) set({ profile: { ...current, ...patch } });
    },
    setOnboarded: (value) => set({ isOnboarded: value }),
    clearError: () => set({ error: null }),
  };
});
