import { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import { useTranslation } from "react-i18next";

import {
  ENGAGEMENT_FILTERS,
  getEngagementDetails,
} from "../../../utils/companyEngagements";
import { normalizeSearchValue } from "../../../utils/companyTechnologies";
import CompanyContentToolbar from "./CompanyContentToolbar";
import ContractDetails from "./ContractDetails";
import ContractList from "./ContractList";

import technologyStyles from "../../../styles/demo/CompanyTechnologies.module.css";

export default function CompanyContracts({
  company,
  initialSelectedEngagementId = null,
  onOpenRelationship,
  onOpenTechnology,
  onOpenSignal,
}) {
  const { t, i18n } = useTranslation();
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [selectedId, setSelectedId] = useState(initialSelectedEngagementId);
  const language = i18n.resolvedLanguage || i18n.language || "en";

  const engagements = useMemo(
    () =>
      (company.contracts || []).map((engagement) =>
        getEngagementDetails(company, engagement, language),
      ),
    [company, language],
  );
  const filters = useMemo(
    () =>
      ENGAGEMENT_FILTERS.filter((filter) => {
        if (filter.id === "all") return true;
        if (filter.id === "expiring-soon") {
          return engagements.some((engagement) => engagement.expiringSoon);
        }
        return engagements.some(
          (engagement) => engagement.filterCategory === filter.id,
        );
      }),
    [engagements],
  );
  const filteredEngagements = useMemo(() => {
    const normalizedQuery = normalizeSearchValue(query);
    return engagements.filter((engagement) => {
      const matchesFilter =
        activeFilter === "all" ||
        (activeFilter === "expiring-soon"
          ? engagement.expiringSoon
          : engagement.filterCategory === activeFilter);
      const searchableText = normalizeSearchValue(
        [
          engagement.title,
          engagement.typeLabel,
          engagement.customerName,
          engagement.providerName,
          engagement.service,
          engagement.scope,
          ...engagement.relatedTechnologies.map((technology) => technology.name),
        ].join(" "),
      );
      return matchesFilter && (!normalizedQuery || searchableText.includes(normalizedQuery));
    });
  }, [activeFilter, engagements, query]);
  const selectedEngagement = engagements.find(
    (engagement) => engagement.id === selectedId,
  );
  const selectionVisible = filteredEngagements.some(
    (engagement) => engagement.id === selectedId,
  );
  const visibleSelection = selectionVisible ? selectedEngagement : null;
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
          filteredEngagements.length === 1
            ? "{{count}} contract or project"
            : "{{count}} contracts & projects",
          { count: filteredEngagements.length },
        )}
        query={query}
        onQueryChange={setQuery}
        searchPlaceholder="Search contracts & projects..."
        searchLabel="Search contracts and projects"
        filterLabel="Contract and project categories"
        filters={filters}
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
      />

      {filteredEngagements.length > 0 ? (
        <div className={`${technologyStyles.content} ${visibleSelection ? technologyStyles.contentWithDetail : ""}`}>
          <ContractList
            engagements={filteredEngagements}
            selectedId={visibleSelection?.id}
            onSelect={setSelectedId}
            formatDate={formatDate}
          />
          {visibleSelection && (
            <ContractDetails
              engagement={visibleSelection}
              language={language}
              onClose={() => setSelectedId(null)}
              onOpenRelationship={onOpenRelationship}
              onOpenTechnology={onOpenTechnology}
              onOpenSignal={onOpenSignal}
              formatDate={formatDate}
            />
          )}
        </div>
      ) : (
        <div className={technologyStyles.emptyState}>
          <h3>{t("No contracts or projects match your search.")}</h3>
          <p>{t("Try another search or reset the contract filter.")}</p>
          <button type="button" onClick={resetFilters}>
            <RotateCcw size={15} aria-hidden="true" />
            {t("Reset filters")}
          </button>
        </div>
      )}
    </div>
  );
}
