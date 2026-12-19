import { useTranslation } from "react-i18next";

import styles from "../../../styles/demo/CompanyDemo.module.css";

export default function CompanyInformation({ company }) {
  const { t, i18n } = useTranslation();
  const { identity, administrativeInformation } = company;
  const location = [identity.headquarters?.locality, identity.headquarters?.country]
    .filter(Boolean)
    .map((item) => t(item))
    .join(", ");
  const fields = [
    ["Legal name", administrativeInformation.legalName?.value],
    ["Enterprise number", administrativeInformation.enterpriseNumber?.value],
    ["Headquarters", location],
    [
      "Founded",
      administrativeInformation.foundedYear?.value
        ? new Intl.NumberFormat(i18n.resolvedLanguage || "en", {
            useGrouping: false,
          }).format(administrativeInformation.foundedYear.value)
        : null,
    ],
    ["Ownership", administrativeInformation.ownership?.value],
    ["Industry", identity.industry],
  ];

  return (
    <section className={styles.informationSection}>
      <h3>{t("Company information")}</h3>
      <dl className={styles.informationList}>
        {fields.map(([label, value]) => (
          <div key={label}>
            <dt>{t(label)}</dt>
            <dd>{value ? t(value) : t("Not available")}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
