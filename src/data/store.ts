import { useSyncExternalStore } from "react";
import type { DbState } from "@/domain/types";
import { createSeed } from "./seed";
import { STORAGE_KEY } from "@/config/app";

/**
 * Demo repository. A single in-memory state object, persisted to localStorage as
 * DEMO PERSISTENCE ONLY — this is not a secure banking database. Services are the
 * only writers; UI reads through `useDb`. In the backend phase this module is
 * replaced by Supabase queries and server-side RPCs.
 */
interface Snapshot {
  db: DbState;
  sessionUserId: string | null;
}

const isBrowser = typeof window !== "undefined";
let snap: Snapshot = load();
const listeners = new Set<() => void>();

function load(): Snapshot {
  if (isBrowser) {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw) as Snapshot;
    } catch {
      /* corrupted demo state — reseed */
    }
  }
  return { db: createSeed(), sessionUserId: null };
}

function persist() {
  if (isBrowser) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snap));
}

function emit() {
  persist();
  listeners.forEach((l) => l());
}

export const store = {
  get: () => snap,
  /** Atomic mutation: the draft is a deep copy; on throw nothing is committed. */
  mutate<T>(fn: (db: DbState) => T): T {
    const draft = structuredClone(snap.db);
    const out = fn(draft);
    snap = { ...snap, db: draft };
    emit();
    return out;
  },
  setSession(userId: string | null) {
    snap = { ...snap, sessionUserId: userId };
    emit();
  },
  reset(keepSession = true) {
    snap = { db: createSeed(), sessionUserId: keepSession ? snap.sessionUserId : null };
    emit();
  },
  nextId(db: DbState, prefix: string) {
    db.seq += 1;
    return `${prefix}_${db.seq}`;
  },
  nextRef(db: DbState, prefix: string) {
    db.seq += 1;
    return `${prefix}-${(Date.now() % 1e7).toString(36).toUpperCase()}${db.seq.toString(36).toUpperCase()}`;
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
};

if (isBrowser) {
  window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_KEY) {
      snap = load();
      listeners.forEach((l) => l());
    }
  });
}

export function useSnapshot() {
  return useSyncExternalStore(store.subscribe, store.get, store.get);
}
export function useDb() {
  return useSnapshot().db;
}
