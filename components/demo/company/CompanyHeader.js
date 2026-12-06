import { Check, ExternalLink, Plus } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import CompanyLogo from "../search/CompanyLogo";

import styles from "../../../styles/demo/CompanyDemo.module.css";

export default function CompanyHeader({
  company,
  companyLists = [],
  memberListIds = [],
  onToggleMembership,
  onCreateList,
}) {
  const { t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [newListName, setNewListName] = useState("");
  const following = memberListIds.length > 0;
  const { identity, enrichment } = company;
  const location = [identity.headquarters?.locality, identity.headquarters?.country]
    .filter(Boolean)
    .map((item) => t(item))
    .join(", ");
  const logoResult = {
    name: identity.name,
    initials: identity.initials,
    logo: identity.logo,
    logoBackground: identity.logoBackground,
    logoScale: identity.logoScale,
    logoColor: "#424348",
  };

  return (
    <header className={styles.profileHeader}>
      <CompanyLogo
        result={logoResult}
        size="profile"
        alt={t("{{company}} logo", { company: identity.name })}
      />

      <div className={styles.profileIdentity}>
        <h2>{identity.name}</h2>
        <p>
          {t(identity.industry)}
          {location && <span aria-hidden="true"> · </span>}
          {location}
        </p>
        {identity.website && (
          <a href={identity.website} target="_blank" rel="noreferrer">
            {identity.websiteLabel}
            <ExternalLink size={14} aria-hidden="true" />
          </a>
        )}
      </div>

      <div className={styles.profileActions}>
        {enrichment?.status === "enriched" && (
          <span className={styles.enrichmentStatus}>
            <Check size={15} strokeWidth={2} aria-hidden="true" />
            {t("Enriched profile")}
          </span>
        )}

        <div className={styles.followMenuWrap}>
          <button
            type="button"
            className={styles.followButton}
            aria-pressed={following}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((value) => !value)}
          >
            {following ? <Check size={17} aria-hidden="true" /> : <Plus size={18} aria-hidden="true" />}
            {t(following ? "Following" : "Follow")}
          </button>
          {menuOpen && (
            <div className={styles.followMenu}>
              <strong>{t("Add to company lists")}</strong>
              {companyLists.map((list) => (
                <label key={list.id}>
                  <input
                    type="checkbox"
                    checked={memberListIds.includes(list.id)}
                    onChange={(event) => onToggleMembership(list.id, event.target.checked)}
                  />
                  <span>{t(list.name)}</span>
                </label>
              ))}
              <form onSubmit={(event) => { event.preventDefault(); const name = newListName.trim(); if (!name) return; onCreateList(name); setNewListName(""); }}>
                <input value={newListName} onChange={(event) => setNewListName(event.target.value)} placeholder={t("New list name")} aria-label={t("New list name")} />
                <button type="submit" aria-label={t("Create list")}><Plus size={14} aria-hidden="true" /></button>
              </form>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
