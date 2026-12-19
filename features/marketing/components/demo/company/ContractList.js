import { ChevronRight } from "lucide-react";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";

import RelationshipLogo from "./RelationshipLogo";

import technologyStyles from "../../../styles/demo/CompanyTechnologies.module.css";
import relationshipStyles from "../../../styles/demo/CompanyRelationships.module.css";

export default function ContractList({ engagements, selectedId, onSelect, formatDate }) {
  const { t } = useTranslation();
  const selectedRowRef = useRef(null);

  useEffect(() => {
    selectedRowRef.current?.scrollIntoView({ block: "nearest" });
  }, [selectedId]);

  return (
    <div
      className={`${technologyStyles.technologyList} ${relationshipStyles.relationshipList}`}
      aria-label={t("Contracts and projects results")}
    >
      {engagements.map((engagement) => {
        const selected = engagement.id === selectedId;
        return (
          <button
            ref={selected ? selectedRowRef : null}
            type="button"
            key={engagement.id}
            className={`${technologyStyles.technologyRow} ${relationshipStyles.relationshipRow} ${selected ? technologyStyles.technologyRowSelected : ""}`}
            aria-pressed={selected}
            onClick={() => onSelect(engagement.id)}
          >
            <RelationshipLogo name={engagement.providerName || engagement.customerName} />
            <span className={technologyStyles.technologyCopy}>
              <strong>{engagement.title}</strong>
              <span>
                {[engagement.providerName, engagement.service].filter(Boolean).join(" · ")}
              </span>
            </span>
            <span className={relationshipStyles.relationshipMeta}>
              <span>{t(engagement.typeLabel)}</span>
              {engagement.lastDocumented && (
                <time dateTime={engagement.lastDocumented}>
                  {formatDate(engagement.lastDocumented)}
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
