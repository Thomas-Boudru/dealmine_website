import Image from "next/image";

import { getPersonInitials } from "../../../utils/companyPeople";
import styles from "../../../styles/demo/CompanyPeople.module.css";

export default function PersonAvatar({ name, large = false, imageUrl = null }) {
  return (
    <span className={`${styles.avatar} ${large ? styles.avatarLarge : ""}`} aria-hidden="true">
      {imageUrl ? (
        <Image src={imageUrl} alt="" width={large ? 58 : 40} height={large ? 58 : 40} unoptimized />
      ) : getPersonInitials(name)}
    </span>
  );
}
