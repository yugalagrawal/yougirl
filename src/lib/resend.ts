import { Resend } from "resend";

// Lazy singleton — not instantiated until first use at runtime
let _resend: Resend | null = null;

export function getResend(): Resend {
  if (!_resend) {
    _resend = new Resend(process.env.RESEND_API_KEY ?? "placeholder");
  }
  return _resend;
}

// Keep the named export for backward compat — also lazy
export const resend = {
  emails: {
    send: (...args: Parameters<Resend["emails"]["send"]>) =>
      getResend().emails.send(...args),
  },
};

export const FROM_EMAIL = process.env.RESEND_FROM_EMAIL ?? "orders@yougirl.in";
