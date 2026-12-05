import Image from "next/image";

import styles from "../../../styles/demo/SearchResults.module.css";

export default function CompanyLogo({ result, size = "list" }) {
  const isDetail = size === "detail";
  const dimension = isDetail ? 80 : 56;
  const logoScale = Number.isFinite(result.logoScale) ? result.logoScale : 1;
  const className = `${styles.companyLogo} ${
    isDetail ? styles.companyLogoDetail : styles.companyLogoList
  } ${!result.logo ? styles.companyLogoFallback : ""}`;

  if (result.logo) {
    return (
      <span
        className={className}
        style={{
          "--logo-background": result.logoBackground || "#ffffff",
          "--logo-scale": logoScale,
        }}
      >
        <Image
          src={result.logo}
          alt=""
          width={dimension}
          height={dimension}
          unoptimized
        />
      </span>
    );
  }

  return (
    <span
      className={className}
      style={{ "--result-color": result.logoColor }}
      aria-hidden="true"
    >
      {result.initials}
    </span>
  );
}
