"use server";

import { Resend } from "resend";
import {
  parseContact,
  type ContactInput,
  type ContactResult,
} from "@/lib/contact";

const FROM = "Arcade Vault <onboarding@resend.dev>";

export async function sendContactMessage(
  input: ContactInput,
): Promise<ContactResult> {
  // A filled honeypot means a bot: report success so it does not retry.
  if (input?.website) return { ok: true };

  const contact = parseContact(input);
  if (!contact) return { ok: false };

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !to) {
    console.error("Contact form: RESEND_API_KEY or CONTACT_TO_EMAIL is not set");
    return { ok: false };
  }

  try {
    // Created here so the build works without the environment variables.
    const resend = new Resend(apiKey);
    // Resend reports API errors in `error` instead of throwing.
    const { error } = await resend.emails.send({
      from: FROM,
      to,
      replyTo: contact.email,
      subject: `[Arcade Vault] Mensaje de ${contact.name}`,
      text: `Nombre: ${contact.name}\nCorreo: ${contact.email}\n\n${contact.message}`,
    });
    if (error) {
      console.error("Contact form: Resend rejected the message", error);
      return { ok: false };
    }
    return { ok: true };
  } catch (error) {
    console.error("Contact form: could not send the message", error);
    return { ok: false };
  }
}
