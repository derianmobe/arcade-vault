// Shared by the contact form and its server action.

export type ContactInput = {
  name: string;
  email: string;
  message: string;
  website: string; // honeypot: people leave it empty
};

export type ContactResult = { ok: true } | { ok: false };

export const CONTACT_LIMITS = { name: 80, email: 254, message: 2000 } as const;

// No spaces or address-list characters: the value goes into Reply-To.
const EMAIL_PATTERN = /^[^\s@,;<>]+@[^\s@,;<>]+$/;

// Returns the trimmed fields, or null if any of them is not acceptable. The
// argument is unknown because a server action can be called with anything.
export function parseContact(
  input: unknown,
): Omit<ContactInput, "website"> | null {
  if (typeof input !== "object" || input === null) return null;
  const { name, email, message } = input as Record<string, unknown>;
  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof message !== "string"
  ) {
    return null;
  }

  const fields = {
    // The name goes into the subject, so it must stay on one line.
    name: name.replace(/\s+/g, " ").trim(),
    email: email.trim(),
    message: message.trim(),
  };

  for (const key of ["name", "email", "message"] as const) {
    if (!fields[key] || fields[key].length > CONTACT_LIMITS[key]) return null;
  }
  return EMAIL_PATTERN.test(fields.email) ? fields : null;
}
