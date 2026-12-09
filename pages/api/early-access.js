import { getSupabaseAdmin } from "../../lib/supabase-admin";
import { getResend } from "../../lib/resend";
import {
  getEarlyAccessEmail,
  normalizeLanguage,
} from "../../emails/early-access";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 8;

const rateLimitStore =
  globalThis.__dealMineEarlyAccessRateLimit || new Map();

globalThis.__dealMineEarlyAccessRateLimit = rateLimitStore;

function getClientAddress(req) {
  const forwardedFor = req.headers["x-forwarded-for"];

  if (typeof forwardedFor === "string") {
    return forwardedFor.split(",")[0].trim();
  }

  return req.socket?.remoteAddress || "unknown";
}

function isRateLimited(req) {
  const now = Date.now();
  const clientAddress = getClientAddress(req);
  const current = rateLimitStore.get(clientAddress);

  if (rateLimitStore.size >= 1000) {
    for (const [address, entry] of rateLimitStore) {
      if (entry.resetAt <= now) rateLimitStore.delete(address);
    }
  }

  if (!current || current.resetAt <= now) {
    rateLimitStore.set(clientAddress, {
      count: 1,
      resetAt: now + RATE_LIMIT_WINDOW_MS,
    });

    return false;
  }

  current.count += 1;

  return current.count > RATE_LIMIT_MAX_REQUESTS;
}

function normalizeText(value) {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
}

function logServiceError(category, error) {
  console.error(`[early-access] ${category}`, {
    code: error?.code,
    name: error?.name,
    statusCode: error?.statusCode || error?.status,
  });
}

function isConnectionError(error) {
  return (
    !error?.code &&
    /fetch|network|connection|resolve/i.test(
      `${error?.name || ""} ${error?.message || ""}`,
    )
  );
}

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "16kb",
    },
  },
  maxDuration: 10,
};

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");

    return res.status(405).json({
      ok: false,
      error: "Method not allowed",
    });
  }

  try {
    const body =
      req.body && typeof req.body === "object" && !Array.isArray(req.body)
        ? req.body
        : {};

    // Silently accept bot submissions that fill the hidden website field.
    if (typeof body.website === "string" && body.website.trim()) {
      return res.status(200).json({ ok: true, created: false });
    }

    if (isRateLimited(req)) {
      console.warn("[early-access] rate_limited");
      res.setHeader("Retry-After", String(RATE_LIMIT_WINDOW_MS / 1000));

      return res.status(429).json({
        ok: false,
        error: "Too many requests",
      });
    }

    const fullName = normalizeText(body.fullName);

    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

    const companyName = normalizeText(body.companyName) || null;

    const language = normalizeLanguage(body.language);

    if (
      !fullName ||
      fullName.length > 100 ||
      !EMAIL_PATTERN.test(email) ||
      email.length > 254 ||
      (companyName && companyName.length > 120)
    ) {
      console.warn("[early-access] validation_failed", {
        invalidFullName: !fullName || fullName.length > 100,
        invalidEmail: !EMAIL_PATTERN.test(email) || email.length > 254,
        invalidCompanyName: Boolean(companyName && companyName.length > 120),
      });

      return res.status(400).json({
        ok: false,
        error: "Invalid request",
      });
    }

    const supabaseAdmin = getSupabaseAdmin();
    const { data: request, error: insertError } = await supabaseAdmin
      .from("early_access_requests")
      .insert({
        full_name: fullName,
        email,
        company_name: companyName,
        language,
      })
      .select("id")
      .single();

    if (insertError?.code === "23505") {
      return res.status(200).json({ ok: true, created: false });
    }

    if (insertError) {
      logServiceError(
        isConnectionError(insertError)
          ? "supabase_connection_failed"
          : "supabase_insert_failed",
        insertError,
      );

      return res.status(500).json({
        ok: false,
        error: "Unable to save request",
      });
    }

    try {
      const emailContent = getEarlyAccessEmail({
        fullName,
        language,
      });

      const { data: emailResult, error: emailError } =
        await getResend().emails.send(
          {
            from: process.env.EMAIL_FROM,
            to: email,
            subject: emailContent.subject,
            html: emailContent.html,
            text: emailContent.text,
          },
          {
            idempotencyKey: `early-access/${request.id}`,
          },
        );

      if (emailError || !emailResult?.id) {
        throw emailError || new Error("Resend did not accept the email.");
      }

      const { error: updateError } = await supabaseAdmin
        .from("early_access_requests")
        .update({
          confirmation_sent_at: new Date().toISOString(),
        })
        .eq("id", request.id);

      if (updateError) {
        logServiceError("supabase_confirmation_update_failed", updateError);
      }
    } catch (emailError) {
      logServiceError(
        emailError?.code === "MISSING_RESEND_CONFIGURATION"
          ? "configuration_failed"
          : isConnectionError(emailError)
            ? "resend_connection_failed"
            : "resend_send_failed",
        emailError,
      );
    }

    return res.status(200).json({ ok: true, created: true });
  } catch (error) {
    logServiceError(
      error?.code === "MISSING_SUPABASE_CONFIGURATION"
        ? "configuration_failed"
        : isConnectionError(error)
          ? "supabase_connection_failed"
          : "unexpected_failure",
      error,
    );

    return res.status(500).json({
      ok: false,
      error: "Internal server error",
    });
  }
}
