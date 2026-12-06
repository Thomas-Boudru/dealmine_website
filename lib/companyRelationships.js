import { getLocalizedValue } from "./companyTechnologies";

const FILTER_BY_TYPE = {
  customer: "customers",
  "technology-vendor": "suppliers",
  "service-provider": "suppliers",
  "implementation-partner": "suppliers",
  supplier: "suppliers",
  "innovation-partner": "partners",
  "public-support-organization": "partners",
  partner: "partners",
  subcontractor: "subcontractors",
  "group-company": "group-companies",
};

export const RELATIONSHIP_FILTERS = [
  { id: "all", label: "All" },
  { id: "customers", label: "Customers" },
  { id: "suppliers", label: "Suppliers" },
  { id: "partners", label: "Partners" },
  { id: "subcontractors", label: "Subcontractors" },
  { id: "group-companies", label: "Group companies" },
];

export const RELATIONSHIP_TYPE_LABELS = {
  customer: "Customer",
  "technology-vendor": "Technology vendor",
  "service-provider": "Service provider",
  "implementation-partner": "Implementation partner",
  supplier: "Supplier",
  "innovation-partner": "Innovation partner",
  "public-support-organization": "Public support organization",
  partner: "Partner",
  subcontractor: "Subcontractor",
  "group-company": "Group company",
};

const RELATIONSHIP_LOGOS = {
  delaware: ["/relationships/delaware.svg", "#fff4f4", 0.78],
  IBM: ["/technologies/ibm.svg", "#f0f5ff", 0.72],
  "Sopra Steria": ["/relationships/sopra-steria.svg", "#fff3f1", 0.76],
  i8c: ["/relationships/i8c.svg", "#f2f7f4", 0.75],
  Archers: ["/relationships/archers.svg", "#f4f4f4", 0.76],
  "Toshiba Global Commerce Solutions": ["/technologies/toshiba.svg", "#fff3f1", 0.78],
  EXPRESSO: ["/relationships/expresso.png", "#fff5ee", 0.76],
  Superellipse: ["/relationships/superellipse.svg", "#f5f2ff", 0.68],
  VLAIO: ["/relationships/vlaio.jpg", "#f1f8f2", 0.76],
  "Tata Consultancy Services": ["/relationships/tcs.svg", "#fff3f6", 0.7],
  MultiMinds: ["/relationships/multiminds.png", "#fff7ef", 0.72],
  Tealium: ["/technologies/tealium.svg", "#0b1626", 0.58],
  Infoblox: ["/technologies/infoblox.png", "#f3f9f2", 0.8],
  SecureLink: ["/relationships/securelink.png", "#f1f7fb", 0.78],
  "Stibo Systems": ["/technologies/stibo-systems.png", "#f1f7f6", 0.78],
  SAP: ["/technologies/sap.svg", "#eef8fd", 0.72],
};

export function getRelationshipLogo(companyName) {
  const logo = RELATIONSHIP_LOGOS[companyName];
  if (!logo) return null;
  return { src: logo[0], background: logo[1], scale: logo[2] };
}

function hasSharedSource(first = [], second = []) {
  return first.some((sourceId) => second.includes(sourceId));
}

function latestDate(values) {
  return values.filter(Boolean).sort((a, b) => b.localeCompare(a))[0] || null;
}

function normalizeName(value) {
  return String(value || "").trim().toLocaleLowerCase();
}

export function getRelationshipFilter(type) {
  return FILTER_BY_TYPE[type] || null;
}

export function getRelationshipDetails(company, relationship, language) {
  const sourceIds = relationship.sourceIds || relationship.evidence?.sourceIds || [];
  const sources = (company.sources || []).filter((source) =>
    sourceIds.includes(source.id),
  );
  const relatedSignals = (company.signals || []).filter((signal) =>
    hasSharedSource(sourceIds, signal.sourceIds || []),
  );
  const relatedTechnologies = (company.technologies || []).filter((technology) =>
    hasSharedSource(sourceIds, technology.sourceIds || []),
  );
  const relatedEngagements = (company.contracts || [])
    .filter(
      (engagement) =>
        normalizeName(engagement.supplierName) ===
          normalizeName(relationship.companyName) &&
        hasSharedSource(sourceIds, engagement.sourceIds || []),
    )
    .map((engagement) => ({
      ...engagement,
      title: getLocalizedValue(engagement, "title", language),
      documentedDate: latestDate([
        ...sources.map((source) => source.publishedAt),
        ...relatedSignals.map((signal) => signal.date),
      ]),
    }));

  return {
    ...relationship,
    filterCategory: getRelationshipFilter(relationship.type),
    service: getLocalizedValue(relationship, "service", language),
    sources,
    relatedSignals,
    relatedTechnologies,
    relatedEngagements,
    lastDocumented: latestDate([
      ...sources.map((source) => source.publishedAt),
      ...relatedSignals.map((signal) => signal.date),
    ]),
  };
}
