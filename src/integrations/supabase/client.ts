import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import { Platform } from "react-native";

import type { Database } from "./types";

function createMemoryAuthStorage() {
  const mem = new Map<string, string>();
  return {
    getItem: (key: string) => Promise.resolve(mem.get(key) ?? null),
    setItem: (key: string, value: string) => {
      mem.set(key, value);
      return Promise.resolve();
    },
    removeItem: (key: string) => {
      mem.delete(key);
      return Promise.resolve();
    },
  };
}

/** Web static export runs in Node where AsyncStorage touches `window`. */
const authStorage =
  Platform.OS === "web" && typeof window === "undefined"
    ? createMemoryAuthStorage()
    : AsyncStorage;

const SUPABASE_URL =
  process.env.EXPO_PUBLIC_SUPABASE_URL ??
  (typeof __DEV__ !== "undefined" && __DEV__ ? "https://placeholder.supabase.co" : undefined);
const SUPABASE_PUBLISHABLE_KEY =
  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  (typeof __DEV__ !== "undefined" && __DEV__
    ? "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.e30.dev-placeholder"
    : undefined);

if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
  throw new Error("Missing EXPO_PUBLIC_SUPABASE_URL or EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
}

if (
  typeof __DEV__ !== "undefined" &&
  __DEV__ &&
  (!process.env.EXPO_PUBLIC_SUPABASE_URL || !process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY)
) {
  console.warn(
    "[supabase] Using placeholder URL/key; set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env for real data.",
  );
}

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: authStorage,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
});
