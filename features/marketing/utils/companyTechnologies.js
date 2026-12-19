export function getLocalizedValue(item, field, language) {
  const locale = language?.split("-")[0];
  return item?.translations?.[locale]?.[field] || item?.[field] || null;
}

export function normalizeSearchValue(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase();
}

function hasSharedSource(first = [], second = []) {
  return first.some((sourceId) => second.includes(sourceId));
}

function latestDate(values) {
  return values.filter(Boolean).sort((a, b) => b.localeCompare(a))[0] || null;
}

export function getTechnologyDetails(company, technology, language) {
  const sourceIds = technology.sourceIds || technology.evidence?.sourceIds || [];
  const relationships = (company.relationships || []).filter((relationship) =>
    hasSharedSource(sourceIds, relationship.sourceIds || []),
  );
  const relatedSignals = (company.signals || []).filter((signal) =>
    hasSharedSource(sourceIds, signal.sourceIds || []),
  );
  const sources = (company.sources || []).filter((source) =>
    sourceIds.includes(source.id),
  );
  const vendors = relationships.filter(
    (relationship) => relationship.type === "technology-vendor",
  );
  const implementationPartners = relationships.filter(
    (relationship) => relationship.type === "implementation-partner",
  );
  const descriptiveRelationship = vendors[0] || implementationPartners[0] || relationships[0];

  return {
    ...technology,
    description:
      getLocalizedValue(descriptiveRelationship, "service", language) ||
      technology.category,
    vendors: vendors.map((relationship) => relationship.companyName),
    implementationPartners: implementationPartners.map(
      (relationship) => relationship.companyName,
    ),
    relatedSignals,
    sources,
    lastDocumented: latestDate([
      ...sources.map((source) => source.publishedAt),
      ...relatedSignals.map((signal) => signal.date),
    ]),
  };
}

export function getTechnologyInitials(name) {
  const firstWord = String(name || "").split(/\s+/)[0];

  if (["SAP", "IBM", "SQL"].includes(firstWord.toUpperCase())) {
    return firstWord.toUpperCase();
  }

  return String(name || "")
    .split(/[\s/-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

const TECHNOLOGY_LOGOS = [
  ["SAP", "sap", "/technologies/sap.svg"],
  ["IBM", "ibm", "/technologies/ibm.svg"],
  ["Python", "python", "/technologies/python.svg"],
  ["Software AG", "software-ag", "/technologies/software-ag.svg"],
  ["Toshiba", "toshiba", "/technologies/toshiba.svg"],
  ["Tealium", "tealium", "/technologies/tealium.svg"],
  ["Infoblox", "infoblox", "/technologies/infoblox.png"],
  ["Stibo", "stibo", "/technologies/stibo-systems.png"],
  ["Java", "java", "/technologies/java.svg"],
  ["SQL", "sql", "/technologies/sql.svg"],
  ["Linux", "linux", "/technologies/linux.svg"],
  ["Git", "git", "/technologies/git.svg"],
];

export function getTechnologyLogo(name) {
  const match = TECHNOLOGY_LOGOS.find(
    ([prefix]) => name === prefix || name.startsWith(`${prefix} `),
  );
  return match ? { brand: match[1], src: match[2] } : null;
}
