import Link from "next/link";

export default function NotFound() {
  return (
    <div className="fade-in px-4 py-24 text-center">
      <div className="font-pixel text-5xl neon-magenta">404</div>
      <h1 className="mt-6 font-pixel text-sm tracking-[0.16em] neon-cyan">
        PÁGINA NO ENCONTRADA
      </h1>
      <p className="mt-4 text-ink-dim">
        Esta pantalla no existe en el Vault.
      </p>
      <Link href="/" className="btn lg mt-6">
        VOLVER AL VAULT
      </Link>
    </div>
  );
}
