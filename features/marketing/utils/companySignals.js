import { getLocalizedValue } from "./companyTechnologies";

const CATEGORY_BY_TYPE = {
  "data-management": "technology-digital",
  "erp-modernization": "technology-digital",
  "data-modernization": "technology-digital",
  "retail-infrastructure": "operations",
  "retail-innovation": "operations",
  investment: "financial",
  expansion: "expansion",
  hiring: "hiring",
  recruitment: "hiring",
  "strategic-recruitment": "hiring",
  "department-expansion": "hiring",
  "job-posting": "hiring",
  "hiring-campaign": "hiring",
  "workforce-expansion": "hiring",
  contracts: "contracts",
  corporate: "corporate",
  management: "management",
  operations: "operations",
  sustainability: "sustainability",
  procurement: "procurement",
};

export const SIGNAL_CATEGORY_LABELS = {
  "technology-digital": "Technology & digital",
  expansion: "Expansion",
  hiring: "Hiring",
  financial: "Financial",
  contracts: "Contracts",
  corporate: "Corporate",
  management: "Management",
  operations: "Operations",
  sustainability: "Sustainability",
  procurement: "Procurement",
};

const CATEGORY_ORDER = [
  "technology-digital",
  "operations",
  "expansion",
  "hiring",
  "financial",
  "contracts",
  "corporate",
  "management",
  "sustainability",
  "procurement",
];

export const SIGNAL_PERIODS = [
  { id: "all", label: "All time", days: null },
  { id: "30-days", label: "Last 30 days", days: 30 },
  { id: "90-days", label: "Last 90 days", days: 90 },
  { id: "6-months", label: "Last 6 months", months: 6 },
  { id: "12-months", label: "Last 12 months", months: 12 },
];

export const BUYING_INTENT_LABELS = {
  confirmed: "Confirmed",
  potential: "Potential",
  "not-confirmed": "Not confirmed",
};

function sharedSourceIds(first = [], second = []) {
  return first.some((sourceId) => second.includes(sourceId));
}

function signalSourceIds(signal) {
  return signal.sourceIds || signal.evidence?.sourceIds || [];
}

export function getSignalCategory(type) {
  return CATEGORY_BY_TYPE[type] || "corporate";
}

export function getSignalFilters(signals = []) {
  const represented = new Set(signals.map((signal) => getSignalCategory(signal.type)));
  return [
    { id: "all", label: "All" },
    ...CATEGORY_ORDER.filter((id) => represented.has(id)).map((id) => ({
      id,
      label: SIGNAL_CATEGORY_LABELS[id],
    })),
  ];
}

export function getSignalDateInfo(signal) {
  if (signal.eventDate) {
    return { value: signal.eventDate, kind: "event", label: "Event date" };
  }

  if (signal.date) {
    if (signal.dateType === "publication") {
      return { value: signal.date, kind: "publication", label: "Published date" };
    }
    if (signal.dateType === "detection") {
      return { value: signal.date, kind: "detection", label: "Detected date" };
    }
    if (signal.dateType === "reporting-period-end") {
      return {
        value: signal.date,
        kind: "reporting-period-end",
        label: "Reporting period end",
      };
    }
    return { value: signal.date, kind: "documented", label: "Documented date" };
  }

  if (signal.publishedAt) {
    return { value: signal.publishedAt, kind: "publication", label: "Published date" };
  }

  if (signal.detectedAt) {
    return { value: signal.detectedAt, kind: "detection", label: "Detected date" };
  }

  return { value: null, kind: null, label: null };
}

export function signalMatchesPeriod(signal, periodId, now = new Date()) {
  if (periodId === "all") return true;

  const date = getSignalDateInfo(signal).value;
  const period = SIGNAL_PERIODS.find((item) => item.id === periodId);
  if (!date || !period) return false;

  const signalDate = new Date(`${date}T00:00:00Z`);
  const upperBoundary = new Date(now);
  const lowerBoundary = new Date(now);
  if (period.days) lowerBoundary.setUTCDate(lowerBoundary.getUTCDate() - period.days);
  if (period.months) lowerBoundary.setUTCMonth(lowerBoundary.getUTCMonth() - period.months);

  return signalDate >= lowerBoundary && signalDate <= upperBoundary;
}

export function sortSignals(signals = []) {
  return [...signals].sort((first, second) => {
    const firstDate = getSignalDateInfo(first).value;
    const secondDate = getSignalDateInfo(second).value;
    if (!firstDate && !secondDate) return 0;
    if (!firstDate) return 1;
    if (!secondDate) return -1;
    return secondDate.localeCompare(firstDate);
  });
}

export function getSignalDetails(company, signal, language) {
  const structuredData = signal.structuredData || {};
  const normalizedSignal = {
    ...signal,
    jobTitle: signal.jobTitle ?? structuredData.jobTitle ?? null,
    department: signal.department ?? structuredData.department ?? null,
    location: signal.location ?? structuredData.location ?? null,
    employmentType: signal.employmentType ?? structuredData.employmentType ?? null,
    vacancyCount:
      signal.vacancyCount ??
      signal.documentedVacancies ??
      structuredData.vacancyCount ??
      null,
    publishedAt: signal.publishedAt ?? structuredData.publishedAt ?? null,
  };
  const structuredJobPosting = structuredData.jobPostingUrl
    ? [{
        id: `${signal.id}-job-posting`,
        url: structuredData.jobPostingUrl,
        title: structuredData.jobTitle || signal.title,
        type: "job-posting",
        publishedAt: structuredData.publishedAt || null,
      }]
    : [];
  const jobPostings = [...(signal.jobPostings || []), ...structuredJobPosting];
  const jobPostingSourceIds = [
    ...(signal.jobPostingSourceIds || []),
    ...jobPostings.flatMap((posting) => [
      ...(posting?.sourceIds || []),
      ...(posting?.sourceId ? [posting.sourceId] : []),
    ]),
  ];
  const sourceIds = [...new Set([...signalSourceIds(signal), ...jobPostingSourceIds])];
  const referencedSources = (company.sources || []).filter((source) => sourceIds.includes(source.id));
  const embeddedJobPostings = jobPostings
    .filter((posting) => posting?.url)
    .map((posting, index) => ({
      id: posting.id || `${signal.id}-job-posting-${index}`,
      url: posting.url,
      type: posting.type || "job-posting",
      title: posting.title || posting.jobTitle || null,
      publisher: posting.publisher || null,
      publishedAt: posting.publishedAt || posting.publicationDate || null,
    }));
  const sources = [...referencedSources, ...embeddedJobPostings].filter(
    (source, index, items) =>
      items.findIndex(
        (candidate) =>
          candidate.id === source.id ||
          (source.url && candidate.url === source.url),
      ) === index,
  );
  const relatedTechnologies = (company.technologies || []).filter((technology) =>
    sharedSourceIds(sourceIds, technology.sourceIds || technology.evidence?.sourceIds || []),
  );
  const relatedRelationships = (company.relationships || []).filter((relationship) =>
    sharedSourceIds(sourceIds, relationship.sourceIds || relationship.evidence?.sourceIds || []),
  );
  const relatedEngagements = (company.contracts || []).filter((engagement) =>
    sharedSourceIds(sourceIds, engagement.sourceIds || engagement.evidence?.sourceIds || []),
  );

  return {
    ...normalizedSignal,
    title: getLocalizedValue(signal, "title", language),
    description: getLocalizedValue(signal, "description", language),
    commercialImplications:
      getLocalizedValue(signal, "commercialImplications", language) ||
      signal.commercialImplications ||
      [],
    category: getSignalCategory(signal.type),
    dateInfo: getSignalDateInfo(normalizedSignal),
    sources,
    relatedTechnologies,
    relatedRelationships,
    relatedEngagements,
  };
}

export function getSignalSourceLabel(company, signal, source) {
  if (source.publisher) return source.publisher;
  const relationship = signal.relatedRelationships?.find((item) =>
    (item.sourceIds || []).includes(source.id),
  );
  return relationship?.companyName || company.identity?.name || "Source";
}
