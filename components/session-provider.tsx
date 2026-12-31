"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

export type User = { name: string } | null;

type Session = {
  user: User;
  login: (name: string) => void;
  signOut: () => void;
};

const SessionContext = createContext<Session | null>(null);

// Fake session, kept in memory only: reloading the page signs the user out.
export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User>(null);
  const login = (name: string) =>
    setUser({ name: name.toUpperCase().slice(0, 10) });
  const signOut = () => setUser(null);

  return (
    <SessionContext value={{ user, login, signOut }}>
      {children}
    </SessionContext>
  );
}

export function useSession() {
  const session = useContext(SessionContext);
  if (!session) throw new Error("useSession needs a SessionProvider");
  return session;
}
