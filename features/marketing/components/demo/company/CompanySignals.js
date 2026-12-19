import { useEffect, useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import { useTranslation } from "react-i18next";

import {
  getSignalDetails,
  getSignalFilters,
  SIGNAL_CATEGORY_LABELS,
  signalMatchesPeriod,
  sortSignals,
} from "../../../utils/companySignals";
import { normalizeSearchValue } from "../../../utils/companyTechnologies";
import CompanyContentToolbar from "./CompanyContentToolbar";
import SignalDetails from "./SignalDetails";
import SignalList from "./SignalList";
import SignalPeriodFilter from "./SignalPeriodFilter";

import technologyStyles from "../../../styles/demo/CompanyTechnologies.module.css";

function searchableValues(signal, t) {
  return [
    signal.title,
    signal.description,
    signal.type,
    t(SIGNAL_CATEGORY_LABELS[signal.category]),
    signal.businessDomain,
    signal.businessDomains,
    signal.jobTitle,
    signal.jobTitles,
    signal.department,
    signal.location,
    signal.locations,
    signal.employmentType,
    signal.scope,
    ...signal.relatedRelationships.map((relationship) => relationship.companyName),
    ...signal.relatedTechnologies.map((technology) => technology.name),
    ...signal.relatedEngagements.map((engagement) => engagement.title),
  ].flat().filter(Boolean).join(" ");
}

export default function CompanySignals({
  company,
  initialSelectedSignalId = null,
  onOpenTechnology,
  onOpenRelationship,
  onOpenEngagement,
}) {
  const { t, i18n } = useTranslation();
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [activePeriod, setActivePeriod] = useState("all");
  const [selectedId, setSelectedId] = useState(initialSelectedSignalId);
  const language = i18n.resolvedLanguage || i18n.language || "en";

  const signals = useMemo(
    () => sortSignals((company.signals || []).map((signal) => getSignalDetails(company, signal, language))),
    [company, language],
  );
  const filters = useMemo(() => getSignalFilters(signals), [signals]);
  const filteredSignals = useMemo(() => {
    const normalizedQuery = normalizeSearchValue(query);
    return signals.filter((signal) => {
      const matchesCategory = activeCategory === "all" || signal.category === activeCategory;
      const matchesPeriod = signalMatchesPeriod(signal, activePeriod);
      const matchesQuery = !normalizedQuery || normalizeSearchValue(searchableValues(signal, t)).includes(normalizedQuery);
      return matchesCategory && matchesPeriod && matchesQuery;
    });
  }, [activeCategory, activePeriod, query, signals, t]);
  const selectedSignal = signals.find((signal) => signal.id === selectedId) || null;
  const selectionVisible = filteredSignals.some((signal) => signal.id === selectedId);
  const visibleSelection = selectionVisible ? selectedSignal : null;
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
    setActiveCategory("all");
    setActivePeriod("all");
    setSelectedId(null);
  };

  return (
    <div className={technologyStyles.technologies}>
      <CompanyContentToolbar
        countLabel={t(filteredSignals.length === 1 ? "{{count}} signal" : "{{count}} signals", { count: filteredSignals.length })}
        query={query}
        onQueryChange={setQuery}
        searchPlaceholder="Search signals..."
        searchLabel="Search signals"
        filterLabel="Signal categories"
        filters={filters}
        activeFilter={activeCategory}
        onFilterChange={setActiveCategory}
        trailingContent={<SignalPeriodFilter value={activePeriod} onChange={setActivePeriod} />}
      />

      {filteredSignals.length > 0 ? (
        <div className={`${technologyStyles.content} ${visibleSelection ? technologyStyles.contentWithDetail : ""}`}>
          <SignalList signals={filteredSignals} selectedId={visibleSelection?.id} onSelect={setSelectedId} formatDate={formatDate} />
          {visibleSelection && (
            <SignalDetails
              company={company}
              signal={visibleSelection}
              language={language}
              formatDate={formatDate}
              onClose={() => setSelectedId(null)}
              onOpenTechnology={onOpenTechnology}
              onOpenRelationship={onOpenRelationship}
              onOpenEngagement={onOpenEngagement}
            />
          )}
        </div>
      ) : (
        <div className={technologyStyles.emptyState}>
          <h3>{t("No signals match your search.")}</h3>
          <p>{t("Try another search or clear the signal filters.")}</p>
          <button type="button" onClick={clearFilters}>
            <RotateCcw size={15} aria-hidden="true" />
            {t("Clear filters")}
          </button>
        </div>
      )}
    </div>
  );
}
