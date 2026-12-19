import { useTranslation } from "react-i18next";

import CompanyContentToolbar from "./CompanyContentToolbar";

export default function TechnologyToolbar({
  count,
  query,
  onQueryChange,
  categories,
  activeCategory,
  onCategoryChange,
}) {
  const { t } = useTranslation();

  return (
    <CompanyContentToolbar
      countLabel={t(count === 1 ? "{{count}} technology" : "{{count}} technologies", { count })}
      query={query}
      onQueryChange={onQueryChange}
      searchPlaceholder="Search technologies..."
      searchLabel="Search technologies"
      filterLabel="Technology categories"
      filters={[{ id: "all", label: "All" }, ...categories.map((category) => ({ id: category, label: category }))]}
      activeFilter={activeCategory}
      onFilterChange={onCategoryChange}
    />
  );
}
