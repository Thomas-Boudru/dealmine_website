import { useEffect, useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import { useTranslation } from "react-i18next";

import {
  DEPARTMENT_LABELS,
  getPeopleFilters,
  getPersonDetails,
} from "../../../utils/companyPeople";
import { normalizeSearchValue } from "../../../utils/companyTechnologies";
import CompanyContentToolbar from "./CompanyContentToolbar";
import PeopleList from "./PeopleList";
import PersonDetails from "./PersonDetails";

import technologyStyles from "../../../styles/demo/CompanyTechnologies.module.css";

export default function CompanyPeople({ company }) {
  const { t, i18n } = useTranslation();
  const [query, setQuery] = useState("");
  const [activeDepartment, setActiveDepartment] = useState("all");
  const [selectedId, setSelectedId] = useState(null);
  const language = i18n.resolvedLanguage || i18n.language || "en";

  const people = useMemo(
    () => (company.people || []).map((person) => getPersonDetails(company, person, language)),
    [company, language],
  );
  const filters = useMemo(() => getPeopleFilters(people), [people]);
  const filteredPeople = useMemo(() => {
    const normalizedQuery = normalizeSearchValue(query);
    return people.filter((person) => {
      const matchesDepartment = activeDepartment === "all" || person.department === activeDepartment;
      const searchableText = normalizeSearchValue([
        person.name,
        person.role,
        person.originalRole,
        person.companyName,
        t(DEPARTMENT_LABELS[person.department]),
      ].filter(Boolean).join(" "));
      return matchesDepartment && (!normalizedQuery || searchableText.includes(normalizedQuery));
    });
  }, [activeDepartment, people, query, t]);
  const selectedPerson = people.find((person) => person.id === selectedId) || null;
  const selectionVisible = filteredPeople.some((person) => person.id === selectedId);
  const visibleSelection = selectionVisible ? selectedPerson : null;
  const dateFormatter = useMemo(
    () => new Intl.DateTimeFormat(language, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }),
    [language],
  );
  const formatDate = (date) => dateFormatter.format(new Date(`${date}T00:00:00Z`));

  useEffect(() => {
    if (selectedId && !selectionVisible) setSelectedId(null);
  }, [selectedId, selectionVisible]);

  const clearFilters = () => {
    setQuery("");
    setActiveDepartment("all");
    setSelectedId(null);
  };

  return (
    <div className={technologyStyles.technologies}>
      <CompanyContentToolbar
        countLabel={t(filteredPeople.length === 1 ? "{{count}} person" : "{{count}} people", { count: filteredPeople.length })}
        query={query}
        onQueryChange={setQuery}
        searchPlaceholder="Search people..."
        searchLabel="Search people"
        filterLabel="People departments"
        filters={filters}
        activeFilter={activeDepartment}
        onFilterChange={setActiveDepartment}
      />

      {filteredPeople.length > 0 ? (
        <div className={`${technologyStyles.content} ${visibleSelection ? technologyStyles.contentWithDetail : ""}`}>
          <PeopleList people={filteredPeople} selectedId={visibleSelection?.id} onSelect={setSelectedId} />
          {visibleSelection && (
            <PersonDetails
              key={visibleSelection.id}
              company={company}
              person={visibleSelection}
              formatDate={formatDate}
              onClose={() => setSelectedId(null)}
            />
          )}
        </div>
      ) : (
        <div className={technologyStyles.emptyState}>
          <h3>{t("No people match your search.")}</h3>
          <p>{t("Try another search or clear the people filters.")}</p>
          <button type="button" onClick={clearFilters}>
            <RotateCcw size={15} aria-hidden="true" />
            {t("Clear filters")}
          </button>
        </div>
      )}
    </div>
  );
}
