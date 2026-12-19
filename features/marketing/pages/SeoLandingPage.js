import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";

import { SEO_PAGES, SEO_PAGE_LINK_LABELS } from "../data/seoPages";
import { useEarlyAccess } from "../../early-access/EarlyAccessContext";
import SecondaryPageLayout from "../components/SecondaryPageLayout";
import SeoHead from "../../../components/seo/SeoHead";

import styles from "../styles/SeoLandingPage.module.css";

export default function SeoLandingPage({ pageId }) {
  const { t } = useTranslation();
  const { openEarlyAccess } = useEarlyAccess();
  const page = SEO_PAGES[pageId];

  return (
    <SecondaryPageLayout>
      <SeoHead
        title={t(page.title)}
        description={t(page.description)}
        path={page.path}
        pageLabel={t(page.eyebrow)}
      />

      <article className={styles.page}>
        <header className={styles.hero}>
          <nav className={styles.breadcrumbs} aria-label={t("Breadcrumb")}>
            <Link href="/">{t("Home")}</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{t(page.eyebrow)}</span>
          </nav>

          <p className={styles.eyebrow}>{t(page.eyebrow)}</p>
          <h1>{t(page.heading)}</h1>
          <p className={styles.introduction}>{t(page.introduction)}</p>

          <button
            type="button"
            className={styles.primaryAction}
            onClick={() =>
              openEarlyAccess({ button_location: `${pageId}_hero` })
            }
          >
            {t("Get early access to Dealmine")}
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        </header>

        <div className={styles.sections}>
          {page.sections.map((section) => (
            <section key={section.heading} className={styles.section}>
              <h2>{t(section.heading)}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph}>{t(paragraph)}</p>
              ))}
            </section>
          ))}
        </div>

        <aside className={styles.related} aria-labelledby="related-heading">
          <p className={styles.relatedEyebrow}>{t("Explore Dealmine")}</p>
          <h2 id="related-heading">{t("Continue exploring")}</h2>
          <div className={styles.relatedLinks}>
            {page.related.map((relatedId) => (
              <Link key={relatedId} href={SEO_PAGES[relatedId].path}>
                {t(SEO_PAGE_LINK_LABELS[relatedId])}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </aside>
      </article>
    </SecondaryPageLayout>
  );
}
