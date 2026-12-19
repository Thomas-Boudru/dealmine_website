export const PRICING_CAPACITY = {
  additionalUserMonthlyPrice: 49,
};

export const PRICING_PLANS = [
  {
    id: "essential",
    name: "Essential",
    illustration: "/illustrations/pricing/essential.webp",
    description: "For independent professionals and small businesses.",
    monthlyPrice: 99,
    annualPrice: 79,
    recommended: false,
    limits: {
      users: 1,
      monitoredCompanies: 50,
      monitoredSearches: 3,
      contactEnrichmentCredits: 50,
    },
    highlightedFeatures: [
      "opportunity-search",
      "company-financial-intelligence",
      "public-procurement",
      "business-relationships",
      "company-monitoring-alerts",
    ],
  },
  {
    id: "professional",
    name: "Professional",
    illustration: "/illustrations/pricing/professional.webp",
    description: "For growing sales teams looking for new opportunities.",
    monthlyPrice: 249,
    annualPrice: 199,
    recommended: true,
    includesPlan: "essential",
    limits: {
      users: 3,
      monitoredCompanies: 250,
      monitoredSearches: 15,
      contactEnrichmentCredits: 200,
    },
    highlightedFeatures: [
      "predictive-buying-signals",
      "opportunity-matching",
      "contract-renewals",
      "competitor-intelligence",
      "solvency-risk",
      "shared-workspaces",
    ],
  },
  {
    id: "business",
    name: "Business",
    illustration: "/illustrations/pricing/business.webp",
    description: "For teams that need intelligence at scale.",
    monthlyPrice: 499,
    annualPrice: 399,
    recommended: false,
    includesPlan: "professional",
    limits: {
      users: 5,
      monitoredCompanies: 1000,
      monitoredSearches: 50,
      contactEnrichmentCredits: 600,
    },
    highlightedFeatures: [
      "advanced-roles-permissions",
      "crm-integrations",
      "api-mcp-access",
    ],
  },
];

const ALL_PLANS = ["essential", "professional", "business"];
const ADVANCED_PLANS = ["professional", "business"];
const BUSINESS_ONLY = ["business"];

export const PRICING_FEATURE_GROUPS = [
  {
    id: "search",
    title: "Search & discovery",
    features: [
      {
        id: "opportunity-search",
        label: "AI-powered opportunity search",
        plans: ALL_PLANS,
      },
      {
        id: "relevance-score",
        label: "Personalized relevance score",
        plans: ALL_PLANS,
      },
      {
        id: "search-filters",
        label: "Advanced search filters",
        plans: ALL_PLANS,
      },
      {
        id: "predictive-buying-signals",
        label: "Predictive buying signals",
        plans: ADVANCED_PLANS,
      },
      {
        id: "opportunity-matching",
        label: "Personalized opportunity matching",
        plans: ADVANCED_PLANS,
      },
    ],
  },
  {
    id: "company",
    title: "Company intelligence",
    features: [
      {
        id: "company-financial-intelligence",
        label: "Company & financial intelligence",
        plans: ALL_PLANS,
      },
      {
        id: "company-profiles",
        label: "Company profiles",
        plans: ALL_PLANS,
      },
      {
        id: "technology-intelligence",
        label: "Technology intelligence",
        plans: ALL_PLANS,
      },
      {
        id: "corporate-groups",
        label: "Corporate group intelligence",
        plans: ALL_PLANS,
      },
      {
        id: "solvency-risk",
        label: "Solvency & risk intelligence",
        plans: ADVANCED_PLANS,
      },
    ],
  },
  {
    id: "market",
    title: "Market intelligence",
    features: [
      {
        id: "public-procurement",
        label: "Public procurement intelligence",
        plans: ALL_PLANS,
      },
      {
        id: "historical-contracts",
        label: "Historical contract awards",
        plans: ALL_PLANS,
      },
      {
        id: "business-relationships",
        label: "Business relationships",
        cardLabel: "Business & corporate relationships",
        plans: ALL_PLANS,
      },
      {
        id: "advertising-signals",
        label: "Advertising & marketing signals",
        plans: ALL_PLANS,
      },
      {
        id: "hiring-signals",
        label: "Hiring intelligence",
        plans: ALL_PLANS,
      },
      {
        id: "contract-renewals",
        label: "Contract renewal intelligence",
        plans: ADVANCED_PLANS,
      },
      {
        id: "competitor-intelligence",
        label: "Competitor intelligence",
        plans: ADVANCED_PLANS,
      },
    ],
  },
  {
    id: "monitoring",
    title: "Contacts & monitoring",
    features: [
      {
        id: "contact-enrichment-credits",
        label: "Contact enrichment credits per month",
        limit: "contactEnrichmentCredits",
      },
      {
        id: "monitored-companies",
        label: "Monitored companies",
        limit: "monitoredCompanies",
      },
      {
        id: "monitored-searches",
        label: "Monitored searches",
        limit: "monitoredSearches",
      },
      {
        id: "company-monitoring-alerts",
        label: "Company monitoring & alerts",
        plans: ALL_PLANS,
      },
      {
        id: "personalized-alerts",
        label: "Personalized alerts",
        plans: ALL_PLANS,
      },
    ],
  },
  {
    id: "team",
    title: "Team & integrations",
    features: [
      {
        id: "included-users",
        label: "Included users",
        limit: "users",
      },
      {
        id: "additional-users",
        label: "Additional users",
        sharedLimit: "additionalUserMonthlyPrice",
        format: "monthlyCurrency",
      },
      {
        id: "csv-exports",
        label: "CSV exports",
        plans: ALL_PLANS,
      },
      {
        id: "shared-workspaces",
        label: "Shared team workspaces",
        plans: ADVANCED_PLANS,
      },
      {
        id: "advanced-roles-permissions",
        label: "Advanced roles & permissions",
        plans: BUSINESS_ONLY,
      },
      {
        id: "crm-integrations",
        label: "CRM integrations",
        plans: BUSINESS_ONLY,
      },
      {
        id: "api-mcp-access",
        label: "API & MCP access",
        plans: BUSINESS_ONLY,
      },
    ],
  },
];

export const PRICING_FEATURES = Object.fromEntries(
  PRICING_FEATURE_GROUPS.flatMap((group) =>
    group.features.map((feature) => [feature.id, feature]),
  ),
);

export function getPricingFeatureValue(plan, feature) {
  if (feature.limit) {
    return plan.limits[feature.limit];
  }

  if (feature.sharedLimit) {
    return PRICING_CAPACITY[feature.sharedLimit];
  }

  return feature.plans.includes(plan.id);
}
