import Link from "next/link";
import Image from "next/image";
import { useTranslation } from "react-i18next";
import { ChevronDown } from "lucide-react";

import styles from "../../styles/navigation/Header.module.css";

export default function HeaderDropdown({
  id,
  label,
  items,
  isOpen,
  onOpen,
  onClose,
  onToggle,
  onNavigate,
}) {
  const { t } = useTranslation();

  return (
    <div
      className={styles.dropdown}
      onMouseEnter={() => {
        if (window.matchMedia("(hover: hover)").matches) {
          onOpen();
        }
      }}
      onMouseLeave={onClose}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          onClose();
        }
      }}
    >
      <button
        type="button"
        className={`${styles.navLink} ${isOpen ? styles.navLinkActive : ""}`}
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={`${id}-navigation`}
      >
        {t(label)}

        <ChevronDown
          size={14}
          className={`${styles.chevron} ${isOpen ? styles.chevronOpen : ""}`}
        />
      </button>

      <div
        id={`${id}-navigation`}
        className={`${styles.dropdownWrapper} ${
          isOpen ? styles.dropdownWrapperOpen : ""
        }`}
        inert={!isOpen}
      >
        <div className={styles.dropdownContent}>
          {items.map((item) => (
            <Link
              key={item.id}
              href={
                item.href ||
                `/#${
                  id === "use-cases" ? `use-cases-${item.id}` : item.id
                }`
              }
              className={styles.dropdownLink}
              onClick={() => onNavigate?.(item)}
            >
              <div className={styles.illustrationWrapper}>
                <Image
                  src={item.image}
                  alt=""
                  width={64}
                  height={64}
                  className={styles.illustration}
                  unoptimized
                />
              </div>

              <div className={styles.dropdownText}>
                <span className={styles.dropdownTitle}>{t(item.label)}</span>

                <span className={styles.dropdownDescription}>
                  {t(item.description)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
