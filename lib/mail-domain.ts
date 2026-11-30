export const MAIL_DOMAIN =
  process.env.MAIL_DOMAIN || process.env.NEXT_PUBLIC_MAIL_DOMAIN || "nanmail.vercel.app";

export function toEmail(input: string): string {
  const trimmed = input.trim().toLowerCase();
  if (trimmed.includes("@")) return trimmed;
  return `${trimmed}@${MAIL_DOMAIN}`;
}