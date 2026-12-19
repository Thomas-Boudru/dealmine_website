import { getLocalizedValue } from "./companyTechnologies";

const FILTER_BY_TYPE = {
  "public-contract": "public-contracts",
  "contract-award": "public-contracts",
  "framework-agreement": "public-contracts",
  "documented-engagement": "private-engagements",
  "private-engagement": "private-engagements",
  "internal-project": "internal-projects",
};

export const ENGAGEMENT_FILTERS = [
  { id: "all", label: "All" },
  { id: "public-contracts", label: "Public contracts" },
  { id: "private-engagements", label: "Private engagements" },
  { id: "internal-projects", label: "Internal projects" },
  { id: "expiring-soon", label: "Expiring soon" },
];

export const ENGAGEMENT_TYPE_LABELS = {
  "public-contract": "Public contract",
  "contract-award": "Public contract award",
  "framework-agreement": "Framework agreement",
  "documented-engagement": "Documented private engagement",
  "private-engagement": "Private engagement",
  "internal-project": "Internal project",
};

function hasSharedSource(first = [], second = []) {
  return first.some((sourceId) => second.includes(sourceId));
}

function latestDate(values) {
  return values.filter(Boolean).sort((a, b) => b.localeCompare(a))[0] || null;
}

function normalizeName(value) {
  return String(value || "").trim().toLocaleLowerCase();
}

export function isExpiringSoon(engagement, now = new Date()) {
  const expiry = engagement.endDate || engagement.estimatedExpiryDate;
  if (!expiry) return false;
  const expiryDate = new Date(`${expiry}T00:00:00`);
  const cutoff = new Date(now);
  cutoff.setFullYear(cutoff.getFullYear() + 1);
  return expiryDate >= now && expiryDate <= cutoff;
}

export function getEngagementDetails(company, engagement, language) {
  const sourceIds = engagement.sourceIds || engagement.evidence?.sourceIds || [];
  const sources = (company.sources || []).filter((source) =>
    sourceIds.includes(source.id),
  );
  const relatedSignals = (company.signals || []).filter((signal) =>
    hasSharedSource(sourceIds, signal.sourceIds || []),
  );
  const relatedRelationships = (company.relationships || []).filter(
    (relationship) =>
      normalizeName(relationship.companyName) ===
        normalizeName(engagement.supplierName) &&
      hasSharedSource(sourceIds, relationship.sourceIds || []),
  );
  const relatedTechnologies = (company.technologies || []).filter((technology) =>
    hasSharedSource(sourceIds, technology.sourceIds || []),
  );
  const primaryRelationship = relatedRelationships[0];

  return {
    ...engagement,
    title: getLocalizedValue(engagement, "title", language),
    filterCategory: FILTER_BY_TYPE[engagement.recordType] || null,
    typeLabel:
      ENGAGEMENT_TYPE_LABELS[engagement.recordType] || "Contract or project",
    customerName: company.identity?.name || company.identity?.legalName || null,
    providerName: engagement.supplierName || null,
    service: getLocalizedValue(primaryRelationship, "service", language),
    scope: primaryRelationship?.scope || null,
    relatedRelationships,
    relatedSignals,
    relatedTechnologies,
    sources,
    lastDocumented: latestDate([
      ...sources.map((source) => source.publishedAt),
      ...relatedSignals.map((signal) => signal.date),
    ]),
    expiringSoon: isExpiringSoon(engagement),
  };
}
