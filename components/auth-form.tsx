"use client";

import { useRouter } from "next/navigation";
import { useLayoutEffect, useState, type FormEvent } from "react";
import { useSession } from "@/components/session-provider";

type Tab = "in" | "up";

const EMPTY_FIELDS = { username: "", email: "", password: "" };

// Visual only: nothing is validated against a server or stored.
export function AuthForm() {
  const router = useRouter();
  const { login, signOut } = useSession();
  const [tab, setTab] = useState<Tab>("in");
  const [fields, setFields] = useState(EMPTY_FIELDS);

  const setField = (field: keyof typeof EMPTY_FIELDS, value: string) =>
    setFields((f) => ({ ...f, [field]: value }));

  // A hidden route keeps its state: do not leave the form filled in.
  useLayoutEffect(() => {
    return () => {
      setTab("in");
      setFields(EMPTY_FIELDS);
    };
  }, []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    login(fields.username.trim() || "PLAYER1");
    router.push("/games");
  };

  const playAsGuest = () => {
    signOut();
    router.push("/games");
  };

  return (
    <div className="av-auth-wrap fade-in">
      <div className="auth-card">
        <div className="auth-header">
          <div className="mark" />
          <h2 className="neon-cyan">ARCADE VAULT</h2>
          <div className="mt-1.5 font-mono text-[11px] tracking-[0.16em] text-ink-faint">
            ACCESO AL SISTEMA · v2.6
          </div>
        </div>

        <div className="auth-tabs">
          <button
            type="button"
            className={tab === "in" ? "on" : ""}
            aria-pressed={tab === "in"}
            onClick={() => setTab("in")}
          >
            INICIAR SESIÓN
          </button>
          <button
            type="button"
            className={tab === "up" ? "on" : ""}
            aria-pressed={tab === "up"}
            onClick={() => setTab("up")}
          >
            CREAR CUENTA
          </button>
        </div>

        <form onSubmit={submit}>
          <div className="field">
            <label htmlFor="auth-username">Usuario</label>
            <input
              id="auth-username"
              autoComplete="username"
              value={fields.username}
              onChange={(e) => setField("username", e.target.value)}
              placeholder="px_kai"
            />
          </div>
          {tab === "up" && (
            <div className="field slide-in">
              <label htmlFor="auth-email">Correo electrónico</label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                value={fields.email}
                onChange={(e) => setField("email", e.target.value)}
                placeholder="jugador@vault.gg"
              />
            </div>
          )}
          <div className="field">
            <label htmlFor="auth-password">Contraseña</label>
            <input
              id="auth-password"
              type="password"
              autoComplete={tab === "in" ? "current-password" : "new-password"}
              value={fields.password}
              onChange={(e) => setField("password", e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <button className="btn lg mt-2 w-full" type="submit">
            {tab === "in" ? "ENTRAR AL VAULT" : "CREAR Y JUGAR"}
          </button>
        </form>

        <button
          type="button"
          className="btn ghost mt-2.5 w-full"
          onClick={playAsGuest}
        >
          JUGAR COMO INVITADO
        </button>

        <div className="auth-divider">O CONTINÚA CON</div>
        <div className="social">
          <button type="button" className="btn ghost">
            ◆ GOOGLE
          </button>
          <button type="button" className="btn ghost">
            ▣ GITHUB
          </button>
        </div>

        <div className="mt-[18px] text-center text-[11px] tracking-[0.1em] text-ink-faint">
          AL ENTRAR ACEPTAS LOS TÉRMINOS DEL SALÓN ARCADE
        </div>
      </div>
    </div>
  );
}
