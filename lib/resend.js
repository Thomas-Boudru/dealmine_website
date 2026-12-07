import { Resend } from "resend";

let resend;

export function getResend() {
  if (resend) return resend;

  if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) {
    throw new Error("Missing Resend server environment variables.");
  }

  resend = new Resend(process.env.RESEND_API_KEY);

  return resend;
}
