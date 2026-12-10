import english from "../locales/en.json";
import french from "../locales/fr.json";
import dutch from "../locales/nl.json";
import { BOOKING_URL } from "../lib/siteConfig";

const SITE_URL = "https://dealmine.io";
const LOGO_URL = `${SITE_URL}/logo/logo.png`;
const HERO_URL = `${SITE_URL}/images/email/early-access.jpg`;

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

  const e = (key) => escapeHtml(t(key));

  const firstName = String(fullName || "")
    .trim()
    .split(/\s+/)[0];

  const greeting = firstName ? `${t("Hi")} ${firstName},` : `${t("Hi")},`;

  const subject = t("You're on the list — DealMine");

  const previewText = t(
    "You're on the list. We'll let you know when DealMine is ready for you.",
  );

  const introduction = t(
    "We're building a smarter way to discover companies, uncover buying signals and find new business opportunities.",
  );

  const confirmation = t(
    "We'll be in touch as soon as your early access is available.",
  );

  const demoText = t("Want a closer look? Book a personal demo with our team.");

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
    :root {
      color-scheme: light;
      supported-color-schemes: light;
    }

    body, table, td, a {
      -webkit-text-size-adjust: 100%;
      -ms-text-size-adjust: 100%;
    }

    table, td {
      mso-table-lspace: 0pt;
      mso-table-rspace: 0pt;
    }

    table {
      border-spacing: 0;
    }

    img {
      border: 0;
      outline: none;
      display: block;
      -ms-interpolation-mode: bicubic;
    }

    @media only screen and (max-width: 620px) {
      .email-shell {
        padding: 16px 10px !important;
      }

      .email-card {
        width: 100% !important;
        border-radius: 12px !important;
      }

      .hero {
        background-position: right center !important;
      }

      .hero-content {
        padding: 24px !important;
        height: 190px !important;
      }

      .hero-title {
        font-size: 28px !important;
        line-height: 34px !important;
      }

      .email-content {
        padding: 28px 24px !important;
      }

      .feature-cell {
        display: block !important;
        width: auto !important;
        text-align: left !important;
        border: 0 !important;
        padding: 7px 0 !important;
      }

      .cta-link {
        display: block !important;
        text-align: center !important;
      }

      .footer-content {
        padding: 0 24px 24px !important;
      }

      .footer-cell {
        display: block !important;
        width: auto !important;
        text-align: left !important;
        padding-bottom: 12px !important;
      }
    }
  </style>
</head>

<body style="
  margin:0;
  padding:0;
  width:100%;
  background-color:#f3f1ed;
  color:#141414;
  font-family:Arial,Helvetica,sans-serif;
">

  <!-- Email preview -->
  <div style="
    display:none;
    max-height:0;
    overflow:hidden;
    opacity:0;
    color:transparent;
    mso-hide:all;
  ">
    ${escapeHtml(previewText)}
  </div>

  <table
    role="presentation"
    width="100%"
    cellspacing="0"
    cellpadding="0"
    border="0"
    bgcolor="#f3f1ed"
  >
    <tr>
      <td
        class="email-shell"
        align="center"
        style="padding:40px 20px;"
      >

        <!-- Main email card -->
        <table
          class="email-card"
          role="presentation"
          width="600"
          cellspacing="0"
          cellpadding="0"
          border="0"
          bgcolor="#ffffff"
          style="
            width:100%;
            max-width:600px;
            background-color:#ffffff;
            border:1px solid #e5e2dd;
            border-radius:16px;
            overflow:hidden;
          "
        >

          <!-- HERO -->
          <!--[if !mso]><!-->
          <tr>
            <td
              class="hero"
              background="${HERO_URL}"
              bgcolor="#080e16"
              valign="top"
              style="
                background-color:#080e16;
                background-image:url('${HERO_URL}');
                background-repeat:no-repeat;
                background-position:right center;
                background-size:cover;
                border-radius:15px 15px 0 0;
              "
            >

              <table
                role="presentation"
                width="100%"
                cellspacing="0"
                cellpadding="0"
                border="0"
              >
                <tr>
                  <td
                    class="hero-content"
                    height="176"
                    valign="top"
                    style="
                      padding:32px 36px;
                      height:176px;
                    "
                  >

                    <!-- Logo -->
                    <table
                      role="presentation"
                      cellspacing="0"
                      cellpadding="0"
                      border="0"
                    >
                      <tr>
                        <td style="
                          padding-right:8px;
                          vertical-align:middle;
                        ">
                          <img
                            src="${LOGO_URL}"
                            width="30"
                            height="30"
                            alt=""
                            style="width:30px;height:30px;"
                          >
                        </td>

                        <td style="
                          color:#ffffff;
                          font-size:23px;
                          font-weight:700;
                          letter-spacing:-0.8px;
                          vertical-align:middle;
                        ">
                          dealmine
                        </td>
                      </tr>
                    </table>

                    <!-- Early access badge -->
                    <table
                      role="presentation"
                      cellspacing="0"
                      cellpadding="0"
                      border="0"
                    >
                      <tr>
                        <td style="padding-top:22px;">
                          <span style="
                            display:inline-block;
                            padding:6px 12px;
                            border:1px solid #b99a72;
                            border-radius:20px;
                            color:#dfc29b;
                            background-color:#111820;
                            font-size:11px;
                            line-height:16px;
                            font-weight:600;
                          ">
                            ${e("Early access")}
                          </span>
                        </td>
                      </tr>
                    </table>

                    <!-- Main heading -->
                    <h1
                      class="hero-title"
                      style="
                        margin:15px 0 0;
                        max-width:330px;
                        font-size:34px;
                        line-height:40px;
                        font-weight:700;
                        letter-spacing:-1.3px;
                        color:#ffffff;
                      "
                    >
                      ${e("You're on")}
                      <br>
                      <span style="color:#dfc29b;">
                        ${e("the list.")}
                      </span>
                    </h1>

                  </td>
                </tr>
              </table>

            </td>
          </tr>
          <!--<![endif]-->

          <!--[if mso]>
          <tr>
            <td width="600" height="272" valign="top" bgcolor="#080e16">
              <v:rect
                xmlns:v="urn:schemas-microsoft-com:vml"
                xmlns:w="urn:schemas-microsoft-com:office:word"
                fill="true"
                stroke="false"
                style="width:600px;height:272px;"
              >
                <v:fill
                  type="frame"
                  src="${HERO_URL}"
                  color="#080e16"
                  aspect="atleast"
                />
                <v:textbox inset="0,0,0,0">
                  <table
                    role="presentation"
                    width="600"
                    height="272"
                    cellspacing="0"
                    cellpadding="0"
                    border="0"
                  >
                    <tr>
                      <td
                        width="528"
                        height="216"
                        valign="top"
                        style="padding:28px 36px;"
                      >
                        <table
                          role="presentation"
                          cellspacing="0"
                          cellpadding="0"
                          border="0"
                        >
                          <tr>
                            <td width="38" height="30" valign="middle">
                              <img
                                src="${LOGO_URL}"
                                width="30"
                                height="30"
                                alt=""
                                style="display:block;width:30px;height:30px;"
                              >
                            </td>
                            <td
                              height="30"
                              valign="middle"
                              style="color:#ffffff;font-family:Arial,Helvetica,sans-serif;font-size:23px;line-height:30px;font-weight:700;letter-spacing:-0.8px;mso-line-height-rule:exactly;"
                            >
                              dealmine
                            </td>
                          </tr>
                        </table>

                        <table
                          role="presentation"
                          cellspacing="0"
                          cellpadding="0"
                          border="0"
                        >
                          <tr>
                            <td height="22" style="font-size:0;line-height:22px;">&nbsp;</td>
                          </tr>
                          <tr>
                            <td
                              height="28"
                              valign="middle"
                              style="padding:0 12px;border:1px solid #b99a72;background-color:#111820;color:#dfc29b;font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:16px;font-weight:600;mso-line-height-rule:exactly;"
                            >
                              ${e("Early access")}
                            </td>
                          </tr>
                        </table>

                        <table
                          role="presentation"
                          width="330"
                          cellspacing="0"
                          cellpadding="0"
                          border="0"
                        >
                          <tr>
                            <td height="15" style="font-size:0;line-height:15px;">&nbsp;</td>
                          </tr>
                          <tr>
                            <td
                              height="40"
                              style="color:#ffffff;font-family:Arial,Helvetica,sans-serif;font-size:34px;line-height:40px;font-weight:700;letter-spacing:-1.3px;mso-line-height-rule:exactly;"
                            >
                              ${e("You're on")}
                            </td>
                          </tr>
                          <tr>
                            <td
                              height="40"
                              style="color:#dfc29b;font-family:Arial,Helvetica,sans-serif;font-size:34px;line-height:40px;font-weight:700;letter-spacing:-1.3px;mso-line-height-rule:exactly;"
                            >
                              ${e("the list.")}
                            </td>
                          </tr>
                        </table>
                      </td>
                    </tr>
                  </table>
                </v:textbox>
              </v:rect>
            </td>
          </tr>
          <![endif]-->

          <!-- EMAIL BODY -->
          <tr>
            <td
              class="email-content"
              style="padding:32px 36px 36px;"
            >

              <p style="
                margin:0 0 16px;
                font-size:17px;
                line-height:26px;
                font-weight:700;
                color:#141414;
              ">
                ${escapeHtml(greeting)}
              </p>

              <p style="
                margin:0 0 16px;
                font-size:15px;
                line-height:25px;
                color:#383838;
              ">
                ${e("Thank you for your interest in DealMine.")}
              </p>

              <p style="
                margin:0;
                font-size:15px;
                line-height:25px;
                color:#383838;
              ">
                ${escapeHtml(introduction)}
              </p>

              <!-- Features -->
              <table
                role="presentation"
                width="100%"
                cellspacing="0"
                cellpadding="0"
                border="0"
              >
                <tr>
                  <td style="padding:26px 0;">
                    <table
                      role="presentation"
                      width="100%"
                      cellspacing="0"
                      cellpadding="0"
                      border="0"
                    >
                      <tr>

                        <td
                          class="feature-cell"
                          width="33%"
                          align="left"
                          style="
                            font-size:12px;
                            line-height:20px;
                            font-weight:600;
                            color:#282828;
                            padding-right:10px;
                            border-right:1px solid #e5e2dd;
                          "
                        >
                          <span style="color:#a48154;">
                            &#10003;
                          </span>
                          &nbsp;${e("Company insights")}
                        </td>

                        <td
                          class="feature-cell"
                          width="33%"
                          align="center"
                          style="
                            font-size:12px;
                            line-height:20px;
                            font-weight:600;
                            color:#282828;
                            padding:0 10px;
                            border-right:1px solid #e5e2dd;
                          "
                        >
                          <span style="color:#a48154;">
                            &#10003;
                          </span>
                          &nbsp;${e("Business signals")}
                        </td>

                        <td
                          class="feature-cell"
                          width="34%"
                          align="right"
                          style="
                            font-size:12px;
                            line-height:20px;
                            font-weight:600;
                            color:#282828;
                            padding-left:10px;
                          "
                        >
                          <span style="color:#a48154;">
                            &#10003;
                          </span>
                          &nbsp;${e("New opportunities")}
                        </td>

                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- Confirmation -->
              <p style="
                margin:0 0 24px;
                font-size:15px;
                line-height:25px;
                color:#383838;
              ">
                ${escapeHtml(confirmation)}
              </p>

              <!-- Demo introduction -->
              <p style="
                margin:0 0 16px;
                font-size:15px;
                line-height:25px;
                color:#383838;
              ">
                ${escapeHtml(demoText)}
              </p>

              <!-- CTA -->
              <table
                role="presentation"
                cellspacing="0"
                cellpadding="0"
                border="0"
              >
                <tr>
                  <td
                    bgcolor="#10151c"
                    style="
                      background-color:#10151c;
                      border-radius:8px;
                      mso-padding-alt:13px 20px;
                    "
                  >
                    <a
                      class="cta-link"
                      href="${escapeHtml(BOOKING_URL)}"
                      target="_blank"
                      style="
                        display:inline-block;
                        padding:13px 20px;
                        color:#ffffff;
                        font-size:14px;
                        line-height:22px;
                        font-weight:600;
                        text-decoration:none;
                        border-radius:8px;
                        mso-padding-alt:0;
                      "
                    >
                      ${e("Book a personal demo")}
                      &nbsp;&nbsp;&rarr;
                    </a>
                  </td>
                </tr>
              </table>

              <!-- Signature -->
              <p style="
                margin:28px 0 0;
                font-size:14px;
                line-height:23px;
                color:#383838;
              ">
                ${e("See you soon,")}
                <br>
                <strong style="color:#141414;">
                  ${e("The DealMine team")}
                </strong>
              </p>

            </td>
          </tr>

          <!-- FOOTER -->
          <tr>
            <td
              class="footer-content"
              style="padding:0 36px 24px;"
            >

              <table
                role="presentation"
                width="100%"
                cellspacing="0"
                cellpadding="0"
                border="0"
                style="border-top:1px solid #e5e2dd;"
              >
                <tr>

                  <td
                    class="footer-cell"
                    width="40%"
                    style="padding-top:20px;"
                  >
                    <table
                      role="presentation"
                      cellspacing="0"
                      cellpadding="0"
                      border="0"
                    >
                      <tr>
                        <td style="padding-right:7px;">
                          <img
                            src="${LOGO_URL}"
                            width="22"
                            height="22"
                            alt=""
                            style="width:22px;height:22px;"
                          >
                        </td>

                        <td style="
                          font-size:16px;
                          font-weight:700;
                          letter-spacing:-0.5px;
                          color:#141414;
                        ">
                          dealmine
                        </td>
                      </tr>
                    </table>
                  </td>

                  <td
                    class="footer-cell"
                    width="60%"
                    align="right"
                    style="
                      padding-top:20px;
                      font-size:11px;
                      line-height:18px;
                      color:#777777;
                    "
                  >
                    &copy; ${year} DealMine
                    &nbsp;&middot;&nbsp;

                    <a
                      href="${SITE_URL}"
                      style="
                        color:#8b6a43;
                        text-decoration:none;
                      "
                    >
                      dealmine.io
                    </a>
                  </td>

                </tr>
              </table>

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
    greeting,
    t("Thank you for your interest in DealMine."),
    introduction,
    [t("Company insights"), t("Business signals"), t("New opportunities")].join(
      " · ",
    ),
    confirmation,
    demoText,
    `${t("Book a personal demo")}: ${BOOKING_URL}`,
    t("See you soon,"),
    t("The DealMine team"),
    SITE_URL,
  ].join("\n\n");

  return { subject, html, text };
}
