import english from "../locales/en.json";
import french from "../locales/fr.json";
import dutch from "../locales/nl.json";
import { BOOKING_URL } from "../lib/siteConfig";

const SITE_URL = "https://dealmine.io";
const LOGO_URL = `${SITE_URL}/logo/logo.png`;

const translations = {
  en: english,
  fr: french,
  nl: dutch,
};

export function normalizeLanguage(language) {
  const code = String(language || "en")
    .toLowerCase()
    .split(/[-_]/)[0];

  return Object.hasOwn(translations, code) ? code : "en";
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function getEarlyAccessEmail({ fullName, language }) {
  const locale = normalizeLanguage(language);
  const t = (key) => translations[locale][key] || translations.en[key] || key;
  const firstName = String(fullName || "").trim().split(/\s+/)[0];
  const safeName = escapeHtml(firstName);
  const subject = t("You're on the list — DealMine");
  const previewText = t(
    "Your early access request has been received. We'll be in touch as soon as your access becomes available.",
  );
  const year = new Date().getFullYear();

  const html = `<!doctype html>
<html lang="${locale}">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="light">
    <meta name="supported-color-schemes" content="light">
    <title>${escapeHtml(subject)}</title>
    <style>
      :root { color-scheme: light; supported-color-schemes: light; }
      body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
      table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
      img { -ms-interpolation-mode: bicubic; border: 0; display: block; outline: none; }
      table { border-collapse: collapse !important; }
      @media only screen and (max-width: 620px) {
        .email-shell { padding: 20px 12px !important; }
        .email-card { border-radius: 16px !important; }
        .email-content { padding: 32px 24px !important; }
        .email-title { font-size: 30px !important; line-height: 36px !important; }
        .demo-panel { padding: 22px !important; }
        .cta-cell, .cta-link { display: block !important; width: auto !important; }
        .cta-link { text-align: center !important; }
      }
    </style>
  </head>
  <body style="margin:0;padding:0;width:100%;background-color:#f1ebe2;color:#141414;font-family:Manrope,Arial,sans-serif;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;mso-hide:all;">
      ${escapeHtml(previewText)}
    </div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;background-color:#f1ebe2;">
      <tr>
        <td class="email-shell" align="center" style="padding:48px 20px;">
          <table class="email-card" role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:600px;background-color:#faf9f6;border:1px solid #dfd6ca;border-radius:20px;overflow:hidden;">
            <tr>
              <td style="height:6px;background-color:#dfc29b;font-size:0;line-height:0;">&nbsp;</td>
            </tr>
            <tr>
              <td class="email-content" style="padding:44px 48px 46px;">
                <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td style="padding-right:11px;vertical-align:middle;">
                      <img src="${LOGO_URL}" width="38" height="38" alt="" style="width:38px;height:38px;border-radius:10px;">
                    </td>
                    <td style="vertical-align:middle;font-family:'Space Grotesk',Arial,sans-serif;font-size:22px;line-height:26px;font-weight:700;letter-spacing:-0.6px;color:#141414;">
                      dealmine
                    </td>
                  </tr>
                </table>

                <h1 class="email-title" style="margin:38px 0 24px;font-family:'Space Grotesk',Arial,sans-serif;font-size:36px;line-height:42px;font-weight:600;letter-spacing:-1.2px;color:#141414;">
                  ${escapeHtml(t("You're on the list."))}
                </h1>

                <p style="margin:0 0 18px;font-size:16px;line-height:27px;color:#282828;">
                  ${escapeHtml(t("Hi"))} ${safeName},
                </p>
                <p style="margin:0 0 18px;font-size:16px;line-height:27px;color:#282828;">
                  ${escapeHtml(t("Thank you for your interest in DealMine."))}
                </p>
                <p style="margin:0 0 18px;font-size:16px;line-height:27px;color:#282828;">
                  ${escapeHtml(
                    t(
                      "We're building a smarter way to explore your market, discover companies, uncover business signals and identify new opportunities.",
                    ),
                  )}
                </p>
                <p style="margin:0;font-size:16px;line-height:27px;color:#282828;">
                  ${escapeHtml(previewText)}
                </p>

                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;margin-top:32px;">
                  <tr>
                    <td class="demo-panel" style="padding:26px;background-color:#f1ebe2;border:1px solid #e3d8ca;border-radius:14px;">
                      <p style="margin:0 0 8px;font-family:'Space Grotesk',Arial,sans-serif;font-size:18px;line-height:25px;font-weight:600;color:#141414;">
                        ${escapeHtml(t("Want to discover DealMine sooner?"))}
                      </p>
                      <p style="margin:0 0 20px;font-size:14px;line-height:23px;color:#61513e;">
                        ${escapeHtml(t("Book a personal demo and get a closer look at what we're building."))}
                      </p>
                      <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                        <tr>
                          <td class="cta-cell" bgcolor="#141414" style="border-radius:9px;">
                            <a class="cta-link" href="${BOOKING_URL}" target="_blank" style="display:inline-block;padding:14px 20px;font-size:14px;line-height:20px;font-weight:700;color:#ffffff;text-decoration:none;border:1px solid #141414;border-radius:9px;">
                              ${escapeHtml(t("Book a personal demo"))} &rarr;
                            </a>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>

                <p style="margin:32px 0 0;font-size:16px;line-height:27px;color:#282828;">
                  ${escapeHtml(t("See you soon,"))}<br>
                  <strong>${escapeHtml(t("The DealMine team"))}</strong>
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:22px 48px;background-color:#141414;color:#b9b5ae;font-size:12px;line-height:19px;text-align:center;">
                &copy; ${year} DealMine &nbsp;&middot;&nbsp;
                <a href="${SITE_URL}" style="color:#dfc29b;text-decoration:none;">dealmine.io</a>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = [
    subject,
    `${t("Hi")} ${firstName},`,
    t("Thank you for your interest in DealMine."),
    t(
      "We're building a smarter way to explore your market, discover companies, uncover business signals and identify new opportunities.",
    ),
    previewText,
    t("Want to discover DealMine sooner?"),
    t("Book a personal demo and get a closer look at what we're building."),
    `${t("Book a personal demo")}: ${BOOKING_URL}`,
    t("See you soon,"),
    t("The DealMine team"),
    SITE_URL,
  ].join("\n\n");

  return { subject, html, text };
}
