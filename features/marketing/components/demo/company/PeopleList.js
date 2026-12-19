import { ChevronRight } from "lucide-react";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";

import { DEPARTMENT_LABELS } from "../../../utils/companyPeople";
import PersonAvatar from "./PersonAvatar";

import technologyStyles from "../../../styles/demo/CompanyTechnologies.module.css";
import styles from "../../../styles/demo/CompanyPeople.module.css";

export default function PeopleList({ people, selectedId, onSelect }) {
  const { t } = useTranslation();
  const selectedRowRef = useRef(null);

  useEffect(() => {
    selectedRowRef.current?.scrollIntoView({ block: "nearest" });
  }, [selectedId]);

  return (
    <div className={`${technologyStyles.technologyList} ${styles.peopleList}`} aria-label={t("People results")}>
      {people.map((person) => {
        const selected = person.id === selectedId;
        return (
          <button
            ref={selected ? selectedRowRef : null}
            type="button"
            key={person.id}
            className={`${technologyStyles.technologyRow} ${styles.personRow} ${selected ? technologyStyles.technologyRowSelected : ""}`}
            aria-pressed={selected}
            onClick={() => onSelect(person.id)}
          >
            <PersonAvatar name={person.name} imageUrl={person.profileImageUrl} />
            <span className={technologyStyles.technologyCopy}>
              <strong>{person.name}</strong>
              <span>{person.role}</span>
            </span>
            <span className={styles.department}>{t(DEPARTMENT_LABELS[person.department])}</span>
            <ChevronRight size={17} aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
}
