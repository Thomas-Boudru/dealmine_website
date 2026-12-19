import { useTranslation } from "react-i18next";

import SecondaryPageLayout from "../components/SecondaryPageLayout";
import SeoHead from "../../../components/seo/SeoHead";
import { LEGAL_PLACEHOLDERS } from "../../../lib/siteConfig";

import styles from "../styles/LegalDocument.module.css";

export default function LegalDocument({ title, introduction, sections }) {
  const { t } = useTranslation();

  const replacePlaceholders = (text) =>
    t(text, {
      ...LEGAL_PLACEHOLDERS,
      interpolation: { escapeValue: false },
    });

  return (
    <SecondaryPageLayout width="reading">
      <SeoHead
        title={`${t(title)} | Dealmine`}
        description={t("Legal information and policies for the Dealmine website.")}
        path={title === "Privacy Policy" ? "/privacy-policy" : "/terms-of-service"}
        pageLabel={t(title)}
        noindex
      />

      <article className={styles.document}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>{t("Legal")}</p>
          <h1 className={styles.title}>{t(title)}</h1>
          <p className={styles.updated}>
            {t("Last updated: {{date}}", {
              date: LEGAL_PLACEHOLDERS.lastUpdated,
            })}
          </p>
          <p className={styles.introduction}>{replacePlaceholders(introduction)}</p>
          <aside className={styles.notice}>
            <strong>{t("Publication notice")}</strong>
            <span>
              {t(
                "Items marked TO CONFIRM must be completed and the document reviewed by qualified Belgian counsel before publication.",
              )}
            </span>
          </aside>
        </header>

        <div className={styles.sections}>
          {sections.map((section, index) => (
            <section key={section.title} className={styles.section}>
              <h2>{index + 1}. {t(section.title)}</h2>

              {section.paragraphs?.map((paragraph) => (
                <p key={paragraph}>{replacePlaceholders(paragraph)}</p>
              ))}

              {section.items && (
                <ul>
                  {section.items.map((item) => (
                    <li key={item}>{replacePlaceholders(item)}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      </article>
    </SecondaryPageLayout>
  );
}
