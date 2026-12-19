import Image from "next/image";

import {
  getTechnologyInitials,
  getTechnologyLogo,
} from "../../../utils/companyTechnologies";

import styles from "../../../styles/demo/CompanyTechnologies.module.css";

export default function TechnologyLogo({ name, large = false }) {
  const logo = getTechnologyLogo(name);

  return (
    <span
      className={`${styles.technologyLogo} ${large ? styles.technologyLogoLarge : ""}`}
      data-brand={logo?.brand}
      aria-hidden="true"
    >
      {logo ? (
        <Image
          className={styles.technologyLogoImage}
          src={logo.src}
          alt=""
          width={large ? 52 : 34}
          height={large ? 52 : 34}
        />
      ) : (
        getTechnologyInitials(name)
      )}
    </span>
  );
}
