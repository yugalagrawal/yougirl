"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useEffect, useState } from "react";

// Demo-only auth: nothing leaves the browser. Any 6-digit code works as the OTP.
export interface DemoUser {
  id: string;
  name: string;
  identifier: string; // email or phone, or google email
  method: "email" | "phone" | "google";
}

interface AuthStore {
  users: Record<string, DemoUser>; // accounts "created" in this browser, keyed by identifier
  user: DemoUser | null;
  exists: (identifier: string) => boolean;
  signIn: (identifier: string) => DemoUser | null;
  createAccount: (identifier: string, name: string, method: DemoUser["method"]) => DemoUser;
  signOut: () => void;
}

export const DEMO_OTP_HINT = "any 6 digits";

export function normalizeIdentifier(raw: string) {
  const v = raw.trim();
  if (v.includes("@")) return { type: "email" as const, value: v.toLowerCase() };
  return { type: "phone" as const, value: v.replace(/[^\d]/g, "").replace(/^91(?=\d{10}$)/, "") };
}

export function isValidIdentifier(raw: string) {
  const { type, value } = normalizeIdentifier(raw);
  if (type === "email") return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  return /^\d{10}$/.test(value);
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      users: {},
      user: null,
      exists: (identifier) => !!get().users[identifier],
      signIn: (identifier) => {
        const u = get().users[identifier] ?? null;
        if (u) set({ user: u });
        return u;
      },
      createAccount: (identifier, name, method) => {
        const user: DemoUser = { id: crypto.randomUUID(), name, identifier, method };
        set((s) => ({ users: { ...s.users, [identifier]: user }, user }));
        return user;
      },
      signOut: () => set({ user: null }),
    }),
    {
      name: "yougirl-demo-auth",
      partialize: (s) => ({ users: s.users, user: s.user }),
    }
  )
);

// True once we are on the client and the persisted account has been read from localStorage.
export function useHydrated() {
  const [h, setH] = useState(false);
  useEffect(() => setH(true), []);
  return h;
}
