import { ChevronRight } from "lucide-react";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";

import TechnologyLogo from "./TechnologyLogo";

import styles from "../../../styles/demo/CompanyTechnologies.module.css";

export default function TechnologyList({ groups, selectedId, onSelect, formatDate }) {
  const { t } = useTranslation();
  const selectedRowRef = useRef(null);

  useEffect(() => {
    selectedRowRef.current?.scrollIntoView({ block: "nearest" });
  }, [selectedId]);

  return (
    <div className={styles.technologyList} aria-label={t("Technology results")}>
      {groups.map((group) => (
        <section className={styles.technologyGroup} key={group.category}>
          <h3>{t(group.category)}</h3>
          <div>
            {group.items.map((technology) => {
              const selected = technology.id === selectedId;
              return (
                <button
                  ref={selected ? selectedRowRef : null}
                  type="button"
                  key={technology.id}
                  className={`${styles.technologyRow} ${selected ? styles.technologyRowSelected : ""}`}
                  aria-pressed={selected}
                  onClick={() => onSelect(technology.id)}
                >
                  <TechnologyLogo name={technology.name} />
                  <span className={styles.technologyCopy}>
                    <strong>{technology.name}</strong>
                    <span>{technology.description}</span>
                  </span>
                  {technology.lastDocumented && (
                    <time dateTime={technology.lastDocumented}>
                      {formatDate(technology.lastDocumented)}
                    </time>
                  )}
                  <ChevronRight size={17} aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
