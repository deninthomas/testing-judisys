"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import seed from "@/data/seed.json";
import { addDays } from "@/lib/format";
import type { Database, Session } from "@/lib/types";

const DB_KEY = "judisys.db.v1";
const SESSION_KEY = "judisys.session";

interface Store {
  db: Database;
  session: Session | null;
  update: (change: (draft: Database) => void) => boolean;
  signIn: (session: Session) => void;
  signOut: () => void;
  reset: () => void;
  toast: (text: string, tone?: "ok" | "error") => void;
}

const StoreContext = createContext<Store | null>(null);

/** Seed dates are stored as day offsets (@D-5, @D+3) so the sample data never goes stale. */
function freshDatabase(): Database {
  const text = JSON.stringify(seed).replace(/@D([+-]\d+)/g, (_, days) => addDays(Number(days)));
  return JSON.parse(text);
}

function readDatabase(): Database {
  try {
    const saved = localStorage.getItem(DB_KEY);
    if (saved) return JSON.parse(saved);
  } catch {
    // Unreadable data falls through to a fresh copy.
  }
  const fresh = freshDatabase();
  localStorage.setItem(DB_KEY, JSON.stringify(fresh));
  return fresh;
}

function readSession(): Session | null {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) ?? "null");
  } catch {
    return null;
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<Database | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [message, setMessage] = useState<{ text: string; tone: string } | null>(null);
  const latest = useRef<Database | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const load = () => {
      latest.current = readDatabase();
      setDb(latest.current);
      setSession(readSession());
    };
    load();
    window.addEventListener("storage", load);
    return () => window.removeEventListener("storage", load);
  }, []);

  const toast = useCallback((text: string, tone: "ok" | "error" = "ok") => {
    clearTimeout(timer.current);
    setMessage({ text, tone });
    timer.current = setTimeout(() => setMessage(null), 4500);
  }, []);

  const update = useCallback(
    (change: (draft: Database) => void) => {
      const next = structuredClone(latest.current!);
      change(next);
      try {
        localStorage.setItem(DB_KEY, JSON.stringify(next));
      } catch {
        toast("Browser storage is full. Remove large files or reset the sample data.", "error");
        return false;
      }
      latest.current = next;
      setDb(next);
      return true;
    },
    [toast],
  );

  const signIn = useCallback((next: Session) => {
    localStorage.setItem(SESSION_KEY, JSON.stringify(next));
    setSession(next);
  }, []);

  const signOut = useCallback(() => {
    localStorage.removeItem(SESSION_KEY);
    setSession(null);
  }, []);

  const reset = useCallback(() => {
    localStorage.removeItem(DB_KEY);
    localStorage.removeItem(SESSION_KEY);
    latest.current = readDatabase();
    setDb(latest.current);
    setSession(null);
  }, []);

  if (!db) {
    return (
      <p className="loading" role="status">
        Loading JudiSys
      </p>
    );
  }

  return (
    <StoreContext value={{ db, session, update, signIn, signOut, reset, toast }}>
      {children}
      <div className="toast-area" role="status" aria-live="polite">
        {message && <p className={`toast toast-${message.tone}`}>{message.text}</p>}
      </div>
    </StoreContext>
  );
}

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useStore must be used inside StoreProvider");
  return store;
}
