import monitoringExamples from "../data/demo/monitoringExamples.json";
import companyProfileData from "../data/demo/companyProfiles.json";
import { SEARCH_SCENARIOS } from "../data/demo/searchScenarios";
import { getLocalizedValue } from "./companyTechnologies";
import { getSignalDateInfo } from "./companySignals";

export const MONITORING_REFERENCE_DATE = monitoringExamples.referenceDate;
export const MONITORING_TIMEZONE = monitoringExamples.timezone;

const WEEKDAY_INDEX = {
  sunday: 0,
  monday: 1,
  tuesday: 2,
  wednesday: 3,
  thursday: 4,
  friday: 5,
  saturday: 6,
};

export function getNextMonitoringRun(schedule) {
  const reference = new Date(`${MONITORING_REFERENCE_DATE}T00:00:00Z`);
  const next = new Date(reference);

  if (schedule?.frequency === "monthly") {
    const targetDay = Math.min(Math.max(Number(schedule.dayOfMonth) || 1, 1), 28);
    next.setUTCDate(targetDay);
    if (next <= reference) next.setUTCMonth(next.getUTCMonth() + 1);
  } else {
    const targetDay = WEEKDAY_INDEX[schedule?.weekday] ?? WEEKDAY_INDEX.monday;
    const daysAhead = (targetDay - reference.getUTCDay() + 7) % 7 || 7;
    next.setUTCDate(next.getUTCDate() + daysAhead);
  }

  const date = next.toISOString().slice(0, 10);
  const localTime = schedule?.localTime || "08:00";
  return `${date}T${localTime}:00+01:00`;
}

export function getLocalizedMonitoringValue(item, field, language) {
  const locale = language?.split("-")[0];
  return item?.translations?.[locale]?.[field] || item?.[field] || null;
}

export function getMonitoringCompany(companyId, language) {
  const reference = monitoringExamples.companies.find((company) => company.id === companyId);
  if (!reference) return null;

  if (reference.profileId) {
    const profile = companyProfileData.profiles.find((item) => item.id === reference.profileId);
    if (!profile) return null;
    return {
      id: companyId,
      name: profile.identity.name,
      industry: profile.identity.industry,
      location: profile.identity.headquarters?.locality || null,
      initials: profile.identity.initials,
      logo: profile.identity.logo,
      logoBackground: profile.identity.logoBackground,
      logoScale: profile.identity.logoScale,
      profileId: profile.id,
      profile,
    };
  }

  const scenario = SEARCH_SCENARIOS.find((item) => item.id === reference.searchResultRef?.scenarioId);
  const result = scenario?.results.find((item) => item.id === reference.searchResultRef?.resultId);
  if (!result) return null;
  return {
    id: companyId,
    name: result.name,
    industry: result.industry,
    location: result.location,
    initials: result.initials,
    logo: result.logo,
    logoBackground: result.logoBackground,
    logoScale: result.logoScale,
    logoColor: result.logoColor,
    profileId: null,
    scenarioId: scenario.id,
    resultId: result.id,
    result,
    language,
  };
}

function resolveProfileActivity(activity, language) {
  const profile = companyProfileData.profiles.find(
    (item) => item.id === activity.evidenceRef?.profileId,
  );
  const signal = profile?.signals?.find(
    (item) => item.id === activity.evidenceRef?.itemId,
  );
  if (!profile || !signal) return null;
  const sourceIds = signal.sourceIds || signal.evidence?.sourceIds || [];
  const sources = (profile.sources || []).filter((source) => sourceIds.includes(source.id));
  const dateInfo = getSignalDateInfo(signal);
  return {
    title: getLocalizedValue(signal, "title", language),
    description: getLocalizedValue(signal, "description", language),
    documentedDate: dateInfo.value,
    documentedDateLabel: dateInfo.label,
    commercialImplications:
      getLocalizedValue(signal, "commercialImplications", language) ||
      signal.commercialImplications ||
      [],
    buyingIntent: signal.buyingIntent,
    sources,
  };
}

function resolveSearchActivity(activity) {
  const scenario = SEARCH_SCENARIOS.find(
    (item) => item.id === activity.evidenceRef?.scenarioId,
  );
  const result = scenario?.results.find(
    (item) => item.id === activity.evidenceRef?.resultId,
  );
  const signal = result?.signals?.[activity.evidenceRef?.signalIndex];
  if (!scenario || !result || !signal) return null;
  return {
    title: signal.title,
    description: signal.description,
    documentedDate: signal.date,
    documentedDateLabel: signal.date ? "Published date" : null,
    commercialImplications: result.potentialOpportunities || [],
    buyingIntent: "not-confirmed",
    sources: signal.sourceUrl
      ? [{
          id: `${activity.id}-source`,
          url: signal.sourceUrl,
          title: signal.title,
          publisher: signal.sourceName,
          publishedAt: signal.date,
          type: "source",
        }]
      : [],
    scenarioId: scenario.id,
    resultId: result.id,
  };
}

export function resolveMonitoringActivity(activity, monitors, lists, language) {
  const company = getMonitoringCompany(activity.companyId, language);
  const evidence = activity.evidenceRef?.dataset === "companyProfiles"
    ? resolveProfileActivity(activity, language)
    : resolveSearchActivity(activity);
  if (!company || !evidence) return null;
  const monitorOrigins = (activity.monitorIds || [])
    .map((id) => monitors.find((monitor) => monitor.id === id))
    .filter(Boolean)
    .map((monitor) => ({
      id: monitor.id,
      type: "monitor",
      name: getLocalizedMonitoringValue(monitor, "name", language),
    }));
  const listOrigins = (activity.listIds || [])
    .map((id) => lists.find((list) => list.id === id))
    .filter(Boolean)
    .map((list) => ({
      id: list.id,
      type: "list",
      name: getLocalizedMonitoringValue(list, "name", language),
    }));
  return {
    ...activity,
    ...evidence,
    company,
    origins: [...monitorOrigins, ...listOrigins],
  };
}

export function createInitialMonitoringState() {
  return {
    monitors: monitoringExamples.monitoredSearches.map((item) => ({ ...item, schedule: { ...item.schedule } })),
    lists: monitoringExamples.companyLists.map((item) => ({ ...item, companyIds: [...item.companyIds], categories: [...item.categories], schedule: { ...item.schedule } })),
    runs: monitoringExamples.monitoringRuns.map((item) => ({ ...item, activityIds: [...item.activityIds] })),
    activity: monitoringExamples.activity.map((item) => ({ ...item, monitorIds: [...item.monitorIds], listIds: [...item.listIds] })),
    notificationSettings: { ...monitoringExamples.notificationSettings },
  };
}

export function getMonitoringCompanies(language) {
  return monitoringExamples.companies
    .map((company) => getMonitoringCompany(company.id, language))
    .filter(Boolean);
}

export function getMonitoringReferenceData() {
  return monitoringExamples;
}
