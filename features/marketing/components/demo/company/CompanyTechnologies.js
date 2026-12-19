import { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import { useTranslation } from "react-i18next";

import {
  getTechnologyDetails,
  normalizeSearchValue,
} from "../../../utils/companyTechnologies";
import TechnologyDetails from "./TechnologyDetails";
import TechnologyList from "./TechnologyList";
import TechnologyToolbar from "./TechnologyToolbar";

import styles from "../../../styles/demo/CompanyTechnologies.module.css";

export default function CompanyTechnologies({ company, initialSelectedTechnologyId = null, onOpenSignal }) {
  const { t, i18n } = useTranslation();
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [selectedId, setSelectedId] = useState(initialSelectedTechnologyId);
  const language = i18n.resolvedLanguage || i18n.language || "en";

  const technologies = useMemo(
    () =>
      (company.technologies || []).map((technology) =>
        getTechnologyDetails(company, technology, language),
      ),
    [company, language],
  );
  const categories = useMemo(
    () => [...new Set(technologies.map((technology) => technology.category))],
    [technologies],
  );
  const filteredTechnologies = useMemo(() => {
    const normalizedQuery = normalizeSearchValue(query);
    return technologies.filter((technology) => {
      const matchesCategory =
        activeCategory === "all" || technology.category === activeCategory;
      const searchableText = normalizeSearchValue(
        [
          technology.name,
          technology.category,
          technology.description,
          technology.vendors.join(" "),
          technology.implementationPartners.join(" "),
        ].join(" "),
      );
      return matchesCategory && (!normalizedQuery || searchableText.includes(normalizedQuery));
    });
  }, [activeCategory, query, technologies]);
  const groups = useMemo(
    () =>
      categories
        .map((category) => ({
          category,
          items: filteredTechnologies.filter(
            (technology) => technology.category === category,
          ),
        }))
        .filter((group) => group.items.length > 0),
    [categories, filteredTechnologies],
  );
  const selectedTechnology = technologies.find(
    (technology) => technology.id === selectedId,
  );
  const selectionVisible = filteredTechnologies.some(
    (technology) => technology.id === selectedId,
  );
  const visibleSelection = selectionVisible ? selectedTechnology : null;
  const dateFormatter = useMemo(
    () => new Intl.DateTimeFormat(language, { month: "short", year: "numeric" }),
    [language],
  );
  const formatDate = (date) => dateFormatter.format(new Date(`${date}T00:00:00`));
  const resetFilters = () => {
    setQuery("");
    setActiveCategory("all");
    setSelectedId(null);
  };

  return (
    <div className={styles.technologies}>
      <TechnologyToolbar
        count={filteredTechnologies.length}
        query={query}
        onQueryChange={setQuery}
        categories={categories}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
      />

      {filteredTechnologies.length > 0 ? (
        <div className={`${styles.content} ${visibleSelection ? styles.contentWithDetail : ""}`}>
          <TechnologyList
            groups={groups}
            selectedId={visibleSelection?.id}
            onSelect={setSelectedId}
            formatDate={formatDate}
          />
          {visibleSelection && (
            <TechnologyDetails
              technology={visibleSelection}
              language={language}
              onClose={() => setSelectedId(null)}
              formatDate={formatDate}
              onOpenSignal={onOpenSignal}
            />
          )}
        </div>
      ) : (
        <div className={styles.emptyState}>
          <h3>{t("No technologies match your filters.")}</h3>
          <p>{t("Try another search or reset the category filter.")}</p>
          <button type="button" onClick={resetFilters}>
            <RotateCcw size={15} aria-hidden="true" />
            {t("Reset filters")}
          </button>
        </div>
      )}
    </div>
  );
}
