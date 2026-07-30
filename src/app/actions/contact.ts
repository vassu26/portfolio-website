"use server";

import { Resend } from "resend";

// Only async functions may be exported from a "use server" module, so the
// shared type and initial state live in ./contact-state.
import type { ContactState } from "./contact-state";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const MIN_MESSAGE = 10;
const MAX_MESSAGE = 5000;
const MAX_NAME = 120;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export async function submitContact(
  _prevState: ContactState,
  formData: FormData
): Promise<ContactState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();
  const honeypot = String(formData.get("website") ?? "").trim();

  // Bots fill every field they find. Report success so they don't retune and retry.
  if (honeypot) {
    return { ok: true, message: "Thanks — your message is on its way." };
  }

  // Validated server-side because client validation is only a convenience.
  const fieldErrors: ContactState["fieldErrors"] = {};
  if (!name) fieldErrors.name = "Please tell me your name.";
  else if (name.length > MAX_NAME) fieldErrors.name = "That name is too long.";

  if (!email) fieldErrors.email = "An email address is required.";
  else if (!EMAIL_RE.test(email)) fieldErrors.email = "That doesn't look like a valid email.";

  if (!message) fieldErrors.message = "Please write a message.";
  else if (message.length < MIN_MESSAGE)
    fieldErrors.message = `A little more detail please (at least ${MIN_MESSAGE} characters).`;
  else if (message.length > MAX_MESSAGE) fieldErrors.message = "That message is too long.";

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, message: "Please fix the highlighted fields.", fieldErrors };
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;

  if (!apiKey || !to) {
    // Misconfiguration is ours, not the visitor's — log it, show them something useful.
    console.error("[contact] Missing RESEND_API_KEY or CONTACT_TO_EMAIL");
    return {
      ok: false,
      message: "The form isn't available right now. Please email me directly.",
    };
  }

  try {
    const resend = new Resend(apiKey);

    const { error } = await resend.emails.send({
      // Resend's shared sender works without domain verification. Swap to
      // hello@<your-domain> once the domain is verified in Resend.
      from: process.env.CONTACT_FROM_EMAIL ?? "Portfolio <onboarding@resend.dev>",
      to: [to],
      // Replying in your mail client goes straight back to the visitor.
      replyTo: email,
      subject: `New message from ${name}`,
      text: `From: ${name} <${email}>\n\n${message}`,
      html: `
        <div style="font-family:system-ui,-apple-system,sans-serif;line-height:1.6">
          <p style="margin:0 0 4px"><strong>From:</strong> ${escapeHtml(name)}</p>
          <p style="margin:0 0 16px"><strong>Email:</strong> ${escapeHtml(email)}</p>
          <hr style="border:none;border-top:1px solid #e5e5e5;margin:16px 0" />
          <p style="white-space:pre-wrap;margin:0">${escapeHtml(message)}</p>
        </div>
      `,
    });

    if (error) {
      // Provider errors can contain internal detail — log, don't surface.
      console.error("[contact] Resend error:", error);
      return { ok: false, message: "Something went wrong sending that. Please try again." };
    }

    return { ok: true, message: "Thanks — your message is on its way." };
  } catch (err) {
    console.error("[contact] Unexpected error:", err);
    return { ok: false, message: "Something went wrong sending that. Please try again." };
  }
}
