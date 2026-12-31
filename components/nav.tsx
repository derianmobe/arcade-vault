"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useSession } from "@/components/session-provider";

export function Nav() {
  return <NavView pathname={usePathname()} />;
}

// Split from Nav so it can also be the Suspense fallback, with no active link.
export function NavView({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);
  const { user, signOut } = useSession();
  const close = () => setOpen(false);

  const homeClass = pathname === "/" ? "active" : "";
  const libraryClass =
    pathname === "/games" || pathname.startsWith("/games/") ? "active" : "";
  const hallClass = pathname === "/hall-of-fame" ? "active" : "";
  const aboutClass = pathname === "/about" ? "active" : "";
  const authClass = pathname === "/auth" ? "active" : "";

  return (
    <>
      <nav className="av-nav">
        <Link href="/" className="logo" onClick={close}>
          <div className="logo-mark" />
          <div className="logo-text neon-cyan">
            ARCADE <span className="neon-magenta">VAULT</span>
          </div>
        </Link>
        <div className="links">
          <Link href="/" className={homeClass}>
            Inicio
          </Link>
          <Link href="/games" className={libraryClass}>
            Biblioteca
          </Link>
          <Link href="/hall-of-fame" className={hallClass}>
            Salón de la Fama
          </Link>
          <Link href="/about" className={aboutClass}>
            Acerca de
          </Link>
        </div>
        <div className="spacer" />
        <div className="coin-counter">
          <span className="coin" />
          <span>CRÉDITOS · 03</span>
        </div>
        {user ? (
          <button
            className="btn ghost auth-btn max-[520px]:ml-0 max-[520px]:px-2.5"
            onClick={signOut}
          >
            {/* Long names are cut on narrow screens to avoid overflow. */}
            <span className="max-[520px]:max-w-14 max-[520px]:truncate">
              {user.name}
            </span>
            ▾
          </button>
        ) : (
          // Very narrow screens have no room for it; the mobile menu has it.
          <Link href="/auth" className="btn auth-btn max-[420px]:hidden">
            Iniciar Sesión
          </Link>
        )}
        <button
          className="btn ghost hamburger"
          onClick={() => setOpen(true)}
          aria-label="Menú"
          aria-expanded={open}
        >
          ≡
        </button>
      </nav>

      <div
        className={"av-mobile-backdrop" + (open ? " open" : "")}
        onClick={close}
      />
      <aside
        className={"av-mobile-panel" + (open ? " open" : "")}
        inert={!open}
      >
        <div className="mb-4 font-pixel text-[11px] neon-cyan">MENÚ</div>
        <Link href="/" className={homeClass} onClick={close}>
          Inicio
        </Link>
        <Link href="/games" className={libraryClass} onClick={close}>
          Biblioteca
        </Link>
        <Link href="/hall-of-fame" className={hallClass} onClick={close}>
          Salón de la Fama
        </Link>
        <Link href="/about" className={aboutClass} onClick={close}>
          Acerca de
        </Link>
        <Link href="/auth" className={authClass} onClick={close}>
          {user ? "Cuenta" : "Iniciar Sesión"}
        </Link>
        <div className="flex-1" />
        <div className="font-pixel text-[9px] tracking-[0.16em] text-ink-faint">
          CRÉDITOS · 03
        </div>
      </aside>
    </>
  );
}
