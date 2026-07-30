"use client";

import { useActionState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Check, Loader2 } from "lucide-react";
import { submitContact } from "@/app/actions/contact";
import { initialContactState } from "@/app/actions/contact-state";

const fieldBase =
  "w-full rounded-xl border border-border bg-card/50 px-4 py-3 text-sm outline-none transition-colors duration-200 placeholder:text-muted/60 focus:border-accent";

function Label({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) {
  return (
    <label
      htmlFor={htmlFor}
      className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted"
    >
      {children}
    </label>
  );
}

function FieldError({ id, children }: { id: string; children?: string }) {
  if (!children) return null;
  return (
    <p id={id} className="mt-1.5 font-mono text-[11px] text-accent">
      {children}
    </p>
  );
}

export default function ContactForm() {
  const [state, formAction, pending] = useActionState(submitContact, initialContactState);
  const prefersReduced = useReducedMotion();
  const errors = state.fieldErrors ?? {};

  if (state.ok) {
    return (
      <motion.div
        initial={prefersReduced ? undefined : { opacity: 0, y: 12 }}
        animate={prefersReduced ? undefined : { opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        role="status"
        aria-live="polite"
        className="flex min-h-[280px] flex-col items-start justify-center rounded-2xl border border-border bg-card/40 p-8"
      >
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent text-white">
          <Check size={18} />
        </span>
        <p className="font-display-italic mt-5 text-3xl">{state.message}</p>
        <p className="mt-2 text-sm text-muted">I usually reply within a couple of days.</p>
      </motion.div>
    );
  }

  return (
    <form
      action={formAction}
      noValidate
      className="rounded-2xl border border-border bg-card/40 p-6 sm:p-8"
    >
      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
        Or send a message
      </p>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="name">Name</Label>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={120}
            disabled={pending}
            data-cursor-hover
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "name-error" : undefined}
            className={`mt-2 ${fieldBase} ${errors.name ? "border-accent" : ""}`}
            placeholder="Your name"
          />
          <FieldError id="name-error">{errors.name}</FieldError>
        </div>

        <div>
          <Label htmlFor="email">Email</Label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            disabled={pending}
            data-cursor-hover
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : undefined}
            className={`mt-2 ${fieldBase} ${errors.email ? "border-accent" : ""}`}
            placeholder="you@example.com"
          />
          <FieldError id="email-error">{errors.email}</FieldError>
        </div>
      </div>

      <div className="mt-5">
        <Label htmlFor="message">Message</Label>
        <textarea
          id="message"
          name="message"
          rows={5}
          required
          minLength={10}
          maxLength={5000}
          disabled={pending}
          data-cursor-hover
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "message-error" : undefined}
          className={`mt-2 resize-y ${fieldBase} ${errors.message ? "border-accent" : ""}`}
          placeholder="What are you working on?"
        />
        <FieldError id="message-error">{errors.message}</FieldError>
      </div>

      {/* Honeypot — hidden from people, irresistible to bots. */}
      <div aria-hidden className="absolute left-[-9999px] h-px w-px overflow-hidden">
        <label htmlFor="website">Leave this field empty</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="mt-7 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          data-cursor-hover
          data-cursor-label="send"
          className="flex items-center gap-2 rounded-full bg-accent px-7 py-3.5 text-sm font-medium text-white transition-all duration-300 hover:scale-105 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
        >
          {pending ? (
            <>
              <Loader2 size={15} className="animate-spin" />
              Sending…
            </>
          ) : (
            <>
              Send message <ArrowUpRight size={15} />
            </>
          )}
        </button>

        {/* Form-level error (validation summary or send failure) */}
        {!state.ok && state.message && (
          <p role="alert" aria-live="polite" className="text-sm text-accent">
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}
