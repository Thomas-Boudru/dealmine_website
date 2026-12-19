import searchExamples from "./searchExamples.json";

const SCENARIO_LABELS = {
  erp: "ERP modernization",
  contracts: "Public IT contracts",
  delaware: "Documented customer relationships",
  cloud: "Cloud infrastructure",
};

const RESULT_NOUNS = {
  company: "companies",
  contract: "contracts",
  relationship: "relationships",
};

const MATCH_HEADINGS = {
  company: "Why this company matches",
  contract: "Why this opportunity matches",
  relationship: "Why this relationship matches",
};

const RESULT_COLORS = ["#3478c9", "#26756d", "#bd5b2a", "#5a3b9e", "#168a87"];

function getInitials(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.match(/[\p{L}\p{N}]/u)?.[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function normalizeSignal(signal, resultId, index, resultType) {
  return {
    id: `${resultId}-signal-${index + 1}`,
    type: resultType,
    title: signal.title,
    description: signal.description,
    sourceName: signal.source?.name || null,
    sourceUrl: signal.source?.url || null,
    date: signal.source?.date || null,
    verificationStatus: signal.source?.verificationStatus || null,
  };
}

function getScoreTone(score) {
  if (score === null || score === undefined) return null;
  if (score >= 85) return "high";
  if (score >= 70) return "medium";
  return "low";
}

function normalizeResult(item, resultType, index) {
  return {
    id: item.id,
    kind: resultType,
    name: item.companyName,
    initials: getInitials(item.companyName),
    logo: item.logo,
    logoBackground: item.logoBackground || null,
    logoScale: item.logoScale ?? 1,
    logoColor: RESULT_COLORS[index % RESULT_COLORS.length],
    location: item.location,
    industry: item.industry,
    employeeRange: item.employeeRange,
    website: item.website,
    enterpriseNumber: item.enterpriseNumber,
    score: item.relevanceScore,
    scoreTone: getScoreTone(item.relevanceScore),
    scoreType: item.scoreType,
    matchExplanation: item.matchExplanation,
    signals: item.signals.map((entry, signalIndex) =>
      normalizeSignal(entry, item.id, signalIndex, resultType),
    ),
    technologies: item.technology || [],
    potentialOpportunities: item.potentialOpportunities || [],
    plannedGoLive: item.plannedGoLive || null,
    projectStatus: item.projectStatus || null,
    contract: item.contract || null,
    relationship: item.relationship || null,
    sections: item.sections || [],
  };
}

export const SEARCH_DEMO_METADATA = {
  schemaVersion: searchExamples.schemaVersion,
  referenceDate: searchExamples.referenceDate,
  publicationReady: searchExamples.publicationReady,
};

export const SEARCH_SCENARIOS = searchExamples.scenarios.map((scenario) => ({
  id: scenario.id,
  label: SCENARIO_LABELS[scenario.id],
  query: scenario.query,
  resultType: scenario.resultType,
  resultNoun: RESULT_NOUNS[scenario.resultType],
  matchHeading: MATCH_HEADINGS[scenario.resultType],
  results: scenario.results.map((item, index) =>
    normalizeResult(item, scenario.resultType, index),
  ),
}));

export const DEFAULT_SEARCH_SCENARIO_ID = searchExamples.defaultScenarioId;
