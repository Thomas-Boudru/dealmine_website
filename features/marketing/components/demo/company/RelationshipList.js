import { ChevronRight } from "lucide-react";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";

import { RELATIONSHIP_TYPE_LABELS } from "../../../utils/companyRelationships";
import RelationshipLogo from "./RelationshipLogo";

import technologyStyles from "../../../styles/demo/CompanyTechnologies.module.css";
import styles from "../../../styles/demo/CompanyRelationships.module.css";

export default function RelationshipList({ relationships, selectedId, onSelect, formatDate }) {
  const { t } = useTranslation();
  const selectedRowRef = useRef(null);

  useEffect(() => {
    selectedRowRef.current?.scrollIntoView({ block: "nearest" });
  }, [selectedId]);

  return (
    <div
      className={`${technologyStyles.technologyList} ${styles.relationshipList}`}
      aria-label={t("Relationship results")}
    >
      {relationships.map((relationship) => {
        const selected = relationship.id === selectedId;
        return (
          <button
            ref={selected ? selectedRowRef : null}
            type="button"
            key={relationship.id}
            className={`${technologyStyles.technologyRow} ${styles.relationshipRow} ${selected ? technologyStyles.technologyRowSelected : ""}`}
            aria-pressed={selected}
            onClick={() => onSelect(relationship.id)}
          >
            <RelationshipLogo name={relationship.companyName} />
            <span className={technologyStyles.technologyCopy}>
              <strong>{relationship.companyName}</strong>
              <span>{relationship.service}</span>
            </span>
            <span className={styles.relationshipMeta}>
              <span>{t(RELATIONSHIP_TYPE_LABELS[relationship.type] || "Documented relationship")}</span>
              {relationship.lastDocumented && (
                <time dateTime={relationship.lastDocumented}>
                  {formatDate(relationship.lastDocumented)}
                </time>
              )}
            </span>
            <ChevronRight size={17} aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
}
