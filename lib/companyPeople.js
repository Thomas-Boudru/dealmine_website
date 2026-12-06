import { getLocalizedValue } from "./companyTechnologies";

export const DEPARTMENT_LABELS = {
  executive: "Executive",
  "it-digital": "IT & Digital",
  finance: "Finance",
  procurement: "Procurement",
  operations: "Operations",
  hr: "HR",
  "sales-marketing": "Sales & Marketing",
  logistics: "Logistics",
  facilities: "Facilities",
  legal: "Legal",
  board: "Board",
  other: "Other",
};

const DEPARTMENT_ORDER = [
  "executive",
  "it-digital",
  "finance",
  "procurement",
  "operations",
  "hr",
  "sales-marketing",
  "logistics",
  "facilities",
  "legal",
  "board",
  "other",
];

export function getPersonDepartment(person) {
  if (person.department && DEPARTMENT_LABELS[person.department]) return person.department;

  const role = String(person.role || "").toLocaleLowerCase();
  if (/\bceo\b|chief executive|directeur général|algemeen directeur/.test(role)) return "executive";
  if (/chairman|chairwoman|board|président|voorzitter/.test(role)) return "board";
  if (/\bcfo\b|chief financial|finance|financial/.test(role)) return "finance";
  if (/procurement|purchasing|buyer/.test(role)) return "procurement";
  if (/human resources|\bhr\b|people director/.test(role)) return "hr";
  if (/legal|general counsel/.test(role)) return "legal";
  if (/logistics|supply chain|warehouse/.test(role)) return "logistics";
  if (/facilities|facility/.test(role)) return "facilities";
  if (/sales|marketing/.test(role)) return "sales-marketing";
  if (/\bit\b|digital|mainframe|iaas|software|data|analytics|system engineer/.test(role)) return "it-digital";
  if (/operations|fine food|farming|manufacturing/.test(role)) return "operations";
  return "other";
}

export function getPeopleFilters(people = []) {
  const represented = new Set(people.map((person) => person.department));
  return [
    { id: "all", label: "All" },
    ...DEPARTMENT_ORDER.filter((id) => represented.has(id)).map((id) => ({
      id,
      label: DEPARTMENT_LABELS[id],
    })),
  ];
}

export function getPersonInitials(name) {
  return String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toLocaleUpperCase();
}

export function getPersonFreshness(person) {
  if (person.lastUpdatedAt) return { date: person.lastUpdatedAt, label: "Last updated", explanation: null };
  if (person.lastCheckedAt) {
    return {
      date: person.lastCheckedAt,
      label: "Last checked",
      explanation: "Date when this information was last checked. The current position may still be unconfirmed.",
    };
  }
  if (person.lastConfirmedAt || person.lastVerifiedAt) {
    return { date: person.lastConfirmedAt || person.lastVerifiedAt, label: "Last confirmed", explanation: null };
  }
  if (person.lastEvidenceAt || person.roleEvidenceDate) {
    return {
      date: person.lastEvidenceAt || person.roleEvidenceDate,
      label: "Last documented",
      explanation: "Date of the latest available evidence supporting this professional role.",
    };
  }
  return { date: null, label: "Information freshness unknown", explanation: null };
}

export function getPersonDetails(company, person, language) {
  const sourceIds = person.sourceIds || person.evidence?.sourceIds || [];
  return {
    ...person,
    role: getLocalizedValue(person, "role", language),
    originalRole: person.role,
    companyName: person.companyName || company.identity?.name || null,
    department: getPersonDepartment(person),
    freshness: getPersonFreshness(person),
    professionalEmail: person.professionalEmail || person.email || null,
    professionalPhone: person.professionalPhone || person.phone || null,
    sources: (company.sources || []).filter((source) => sourceIds.includes(source.id)),
  };
}

export function getPersonSourceLabel(company, source) {
  if (source.publisher) return source.publisher;
  if (source.type === "company-publication" || source.type === "company-report") {
    return company.identity?.name || "Company website";
  }
  try {
    return new URL(source.url).hostname.replace(/^www\./, "");
  } catch {
    return "Source";
  }
}
