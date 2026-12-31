"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { sendContactMessage } from "@/app/about/actions";
import { CONTACT_LIMITS, type ContactInput } from "@/lib/contact";

const EMPTY_FORM: ContactInput = {
  name: "",
  email: "",
  message: "",
  website: "",
};

type Status = "idle" | "sending" | "sent" | "failed";

function Terminal({
  failed = false,
  children,
}: {
  failed?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={"terminal-success" + (failed ? " failed" : "")}>
      <div className="term-bar">
        <span className="dot r" />
        <span className="dot y" />
        <span className="dot g" />
        <span className="term-title">{"VAULT-OS // TERMINAL"}</span>
      </div>
      <div className="term-body" role="status">
        <div className="line">
          <span className="prompt">vault@arcade:~$</span> ./send_message
          --to=team
        </div>
        {children}
      </div>
    </div>
  );
}

export function ContactForm() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [status, setStatus] = useState<Status>("idle");
  const [shake, setShake] = useState(false);

  // In an effect so the timer is cleared when the page is hidden or removed.
  useEffect(() => {
    if (!shake) return;
    const timer = setTimeout(() => setShake(false), 400);
    return () => clearTimeout(timer);
  }, [shake]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setShake(true);
      return;
    }
    setStatus("sending");
    try {
      const { ok } = await sendContactMessage(form);
      setStatus(ok ? "sent" : "failed");
    } catch {
      // The request itself failed, for example with no network.
      setStatus("failed");
    }
  }

  function reset() {
    setStatus("idle");
    setForm(EMPTY_FORM);
  }

  return (
    <form
      className={"contact-form" + (shake ? " shake" : "")}
      onSubmit={onSubmit}
    >
      {status === "sent" ? (
        <Terminal>
          <div className="line dim">[OK] Conectando con servidor…</div>
          <div className="line dim">[OK] Validando contenido…</div>
          <div className="line dim">[OK] Transmitiendo paquete…</div>
          <div className="line success">
            &gt; MENSAJE RECIBIDO. TE RESPONDEREMOS PRONTO. GRACIAS,{" "}
            {form.name.trim().toUpperCase()}.<span className="caret">_</span>
          </div>
          <div className="mt-[18px]">
            <button className="btn ghost" type="button" onClick={reset}>
              ENVIAR OTRO MENSAJE
            </button>
          </div>
        </Terminal>
      ) : status === "failed" ? (
        <Terminal failed>
          <div className="line dim">[ERROR] Transmitiendo paquete…</div>
          <div className="line success">
            &gt; NO SE PUDO ENVIAR EL MENSAJE. INTÉNTALO DE NUEVO.
            <span className="caret">_</span>
          </div>
          <div className="mt-[18px]">
            <button
              className="btn ghost"
              type="button"
              onClick={() => setStatus("idle")}
            >
              REINTENTAR
            </button>
          </div>
        </Terminal>
      ) : (
        <>
          <div className="field">
            <label htmlFor="contact-name">NOMBRE</label>
            <input
              id="contact-name"
              value={form.name}
              maxLength={CONTACT_LIMITS.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="px_kai"
            />
          </div>
          <div className="field">
            <label htmlFor="contact-email">CORREO ELECTRÓNICO</label>
            <input
              id="contact-email"
              type="email"
              value={form.email}
              maxLength={CONTACT_LIMITS.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="jugador@vault.gg"
            />
          </div>
          <div className="field">
            <label htmlFor="contact-message">MENSAJE</label>
            <textarea
              id="contact-message"
              rows={5}
              value={form.message}
              maxLength={CONTACT_LIMITS.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Cuéntanos qué tienes en mente…"
            />
          </div>
          {/* Honeypot: off screen, only bots fill it. */}
          <div className="absolute -left-[9999px]" aria-hidden="true">
            <input
              id="contact-hp"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              tabIndex={-1}
              autoComplete="off"
            />
          </div>
          <button
            className="btn xl press w-full"
            type="submit"
            disabled={status === "sending"}
          >
            {status === "sending" ? "ENVIANDO…" : "▶ ENVIAR MENSAJE"}
          </button>
        </>
      )}
    </form>
  );
}
