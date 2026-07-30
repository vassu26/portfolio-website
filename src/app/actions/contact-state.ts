/**
 * Shared shape for the contact Server Action's result.
 *
 * Kept out of `contact.ts` because a `"use server"` module may only export
 * async functions — exporting the initial-state object from there is a
 * build-time error.
 */
export type ContactState = {
  ok: boolean;
  message: string;
  fieldErrors?: Partial<Record<"name" | "email" | "message", string>>;
};

export const initialContactState: ContactState = { ok: false, message: "" };
