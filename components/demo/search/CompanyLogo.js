import Image from "next/image";

import styles from "../../../styles/demo/SearchResults.module.css";

export default function CompanyLogo({ result, size = "list", alt = "" }) {
  const isDetail = size === "detail";
  const isProfile = size === "profile";
  const isCompact = size === "compact";
  const isPanel = size === "panel";
  const isPreview = size === "preview";
  const isSelector = size === "selector";
  const dimension = isSelector ? 34 : isPreview ? 30 : isCompact || isPanel ? (isCompact ? 40 : 64) : isProfile || isDetail ? 80 : 56;
  const logoScale = Number.isFinite(result.logoScale) ? result.logoScale : 1;
  const className = `${styles.companyLogo} ${
    isProfile
      ? styles.companyLogoProfile
      : isPanel
        ? styles.companyLogoPanel
        : isSelector
          ? styles.companyLogoSelector
        : isPreview
          ? styles.companyLogoPreview
        : isCompact
          ? styles.companyLogoCompact
          : isDetail
            ? styles.companyLogoDetail
            : styles.companyLogoList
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
          alt={alt}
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
