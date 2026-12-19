import { useEffect, useState } from "react";

import {
  DEFAULT_SEARCH_SCENARIO_ID,
  SEARCH_SCENARIOS,
} from "../../../data/demo/searchScenarios";
import SearchHome from "./SearchHome";
import SearchResults from "./SearchResults";

export default function SearchDemo({
  onViewCompany,
  availableCompanyIds = [],
  requestedSearch,
  monitors = [],
  onCreateMonitor,
  onOpenMonitoring,
}) {
  const defaultScenario =
    SEARCH_SCENARIOS.find((item) => item.id === DEFAULT_SEARCH_SCENARIO_ID) ||
    SEARCH_SCENARIOS[0];

  const [scenarioId, setScenarioId] = useState(defaultScenario.id);
  const [view, setView] = useState("search");
  const [selectedResultId, setSelectedResultId] = useState(
    defaultScenario.results[0].id,
  );
  const [mobileDetails, setMobileDetails] = useState(false);

  const scenario =
    SEARCH_SCENARIOS.find((item) => item.id === scenarioId) ||
    SEARCH_SCENARIOS[0];

  const selectedResult =
    scenario.results.find((item) => item.id === selectedResultId) ||
    scenario.results[0];

  useEffect(() => {
    if (!requestedSearch?.requestId) return;
    const requestedScenario = SEARCH_SCENARIOS.find((item) => item.id === requestedSearch.scenarioId) || SEARCH_SCENARIOS[0];
    setScenarioId(requestedScenario.id);
    setSelectedResultId(requestedScenario.results[0].id);
    setMobileDetails(false);
    setView(requestedSearch.openResults ? "results" : "search");
  }, [requestedSearch]);

  function handleScenarioChange(nextScenarioId) {
    setScenarioId(nextScenarioId);
  }

  function handleSearch(event) {
    event.preventDefault();

    setSelectedResultId(scenario.results[0].id);
    setMobileDetails(false);
    setView("results");
  }

  function handleBackToSearch() {
    setMobileDetails(false);
    setView("search");
  }

  function handleSelectResult(resultId) {
    setSelectedResultId(resultId);
    setMobileDetails(true);
  }

  if (view === "search") {
    return (
      <SearchHome
        scenario={scenario}
        scenarios={SEARCH_SCENARIOS}
        onScenarioChange={handleScenarioChange}
        onSubmit={handleSearch}
      />
    );
  }

  return (
    <SearchResults
      scenario={scenario}
      selectedResult={selectedResult}
      mobileDetails={mobileDetails}
      onBackToSearch={handleBackToSearch}
      onBackToResults={() => setMobileDetails(false)}
      onSelectResult={handleSelectResult}
      onViewCompany={
        availableCompanyIds.includes(selectedResult.id)
          ? onViewCompany
          : undefined
      }
      existingMonitor={monitors.find((monitor) => monitor.scenarioId === scenario.id)}
      onCreateMonitor={onCreateMonitor}
      onOpenMonitoring={onOpenMonitoring}
    />
  );
}
