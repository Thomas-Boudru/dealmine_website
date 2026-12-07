import { Resend } from "resend";

let resend;

export function getResend() {
  if (resend) return resend;

  if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) {
    const error = new Error("Missing Resend server environment variables.");
    error.code = "MISSING_RESEND_CONFIGURATION";
    throw error;
  }

  resend = new Resend(process.env.RESEND_API_KEY);

  return resend;
}
