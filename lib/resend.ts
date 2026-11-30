import { Resend } from "resend";

let _resend: Resend | null = null;

export function getResend(): Resend {
  if (!_resend) {
    const key = process.env.RESEND_API_KEY;
    if (!key) throw new Error("RESEND_API_KEY is not set");
    _resend = new Resend(key);
  }
  return _resend;
}

export const resend = new Proxy({} as Resend, {
  get(_t, prop) {
    const r = getResend();
    const v = (r as unknown as Record<string, unknown>)[prop as string];
    return typeof v === "function" ? (v as (...a: unknown[]) => unknown).bind(r) : v;
  },
});

export const RESEND_WEBHOOK_SECRET = process.env.RESEND_WEBHOOK_SECRET ?? "";
