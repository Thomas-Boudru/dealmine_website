import { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import { useTranslation } from "react-i18next";

import {
  getRelationshipDetails,
  RELATIONSHIP_FILTERS,
  RELATIONSHIP_TYPE_LABELS,
} from "../../../utils/companyRelationships";
import { normalizeSearchValue } from "../../../utils/companyTechnologies";
import CompanyContentToolbar from "./CompanyContentToolbar";
import RelationshipDetails from "./RelationshipDetails";
import RelationshipList from "./RelationshipList";

import technologyStyles from "../../../styles/demo/CompanyTechnologies.module.css";

export default function CompanyRelationships({
  company,
  initialSelectedRelationshipId = null,
  onOpenTechnology,
  onOpenEngagement,
  onOpenSignal,
}) {
  const { t, i18n } = useTranslation();
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [selectedId, setSelectedId] = useState(initialSelectedRelationshipId);
  const language = i18n.resolvedLanguage || i18n.language || "en";

  const relationships = useMemo(
    () =>
      (company.relationships || []).map((relationship) =>
        getRelationshipDetails(company, relationship, language),
      ),
    [company, language],
  );
  const filters = useMemo(
    () =>
      RELATIONSHIP_FILTERS.filter(
        (filter) =>
          filter.id === "all" ||
          relationships.some(
            (relationship) => relationship.filterCategory === filter.id,
          ),
      ),
    [relationships],
  );
  const filteredRelationships = useMemo(() => {
    const normalizedQuery = normalizeSearchValue(query);
    return relationships.filter((relationship) => {
      const matchesFilter =
        activeFilter === "all" || relationship.filterCategory === activeFilter;
      const searchableText = normalizeSearchValue(
        [
          relationship.companyName,
          relationship.type,
          t(RELATIONSHIP_TYPE_LABELS[relationship.type] || "Documented relationship"),
          relationship.service,
          relationship.scope,
        ].join(" "),
      );
      return matchesFilter && (!normalizedQuery || searchableText.includes(normalizedQuery));
    });
  }, [activeFilter, query, relationships, t]);
  const selectedRelationship = relationships.find(
    (relationship) => relationship.id === selectedId,
  );
  const selectionVisible = filteredRelationships.some(
    (relationship) => relationship.id === selectedId,
  );
  const visibleSelection = selectionVisible ? selectedRelationship : null;
  const dateFormatter = useMemo(
    () => new Intl.DateTimeFormat(language, { month: "short", year: "numeric" }),
    [language],
  );
  const formatDate = (date) => dateFormatter.format(new Date(`${date}T00:00:00`));
  const resetFilters = () => {
    setQuery("");
    setActiveFilter("all");
    setSelectedId(null);
  };

  return (
    <div className={technologyStyles.technologies}>
      <CompanyContentToolbar
        countLabel={t(
          filteredRelationships.length === 1
            ? "{{count}} relationship"
            : "{{count}} relationships",
          { count: filteredRelationships.length },
        )}
        query={query}
        onQueryChange={setQuery}
        searchPlaceholder="Search companies..."
        searchLabel="Search companies"
        filterLabel="Relationship categories"
        filters={filters}
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
      />

      {filteredRelationships.length > 0 ? (
        <div className={`${technologyStyles.content} ${visibleSelection ? technologyStyles.contentWithDetail : ""}`}>
          <RelationshipList
            relationships={filteredRelationships}
            selectedId={visibleSelection?.id}
            onSelect={setSelectedId}
            formatDate={formatDate}
          />
          {visibleSelection && (
            <RelationshipDetails
              relationship={visibleSelection}
              language={language}
              onClose={() => setSelectedId(null)}
              onOpenTechnology={onOpenTechnology}
              onOpenEngagement={onOpenEngagement}
              onOpenSignal={onOpenSignal}
              formatDate={formatDate}
            />
          )}
        </div>
      ) : (
        <div className={technologyStyles.emptyState}>
          <h3>{t("No relationships match your search.")}</h3>
          <p>{t("Try another search or reset the relationship filter.")}</p>
          <button type="button" onClick={resetFilters}>
            <RotateCcw size={15} aria-hidden="true" />
            {t("Reset filters")}
          </button>
        </div>
      )}
    </div>
  );
}
