import { useState } from "react";
import { Info } from "lucide-react";
import { useTranslation } from "react-i18next";

import companyProfileData from "../../../data/demo/companyProfiles.json";
import CompanyHeader from "./CompanyHeader";
import CompanyPeople from "./CompanyPeople";
import CompanyContracts from "./CompanyContracts";
import CompanyFinancials from "./CompanyFinancials";
import CompanyNavigation, { COMPANY_TABS } from "./CompanyNavigation";
import CompanyOverview from "./CompanyOverview";
import CompanyRelationships from "./CompanyRelationships";
import CompanySearchToolbar from "./CompanySearchToolbar";
import CompanySignals from "./CompanySignals";
import CompanyTechnologies from "./CompanyTechnologies";

import styles from "../../../styles/demo/CompanyDemo.module.css";

export default function CompanyDemo({
  companyId,
  companyLists = [],
  onToggleMembership,
  onCreateList,
}) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("overview");
  const [technologyTargetId, setTechnologyTargetId] = useState(null);
  const [relationshipTargetId, setRelationshipTargetId] = useState(null);
  const [engagementTargetId, setEngagementTargetId] = useState(null);
  const [signalTargetId, setSignalTargetId] = useState(null);
  const company =
    companyProfileData.profiles.find((profile) => profile.id === companyId) ||
    companyProfileData.profiles.find(
      (profile) => profile.id === companyProfileData.defaultCompanyId,
    ) ||
    companyProfileData.profiles[0];
  const activeTabDefinition =
    COMPANY_TABS.find((tab) => tab.id === activeTab) || COMPANY_TABS[0];
  const memberListIds = companyLists
    .filter((list) => list.companyIds.includes(company.id))
    .map((list) => list.id);
  const handleTabChange = (tabId) => {
    if (tabId !== "technologies") setTechnologyTargetId(null);
    if (tabId !== "relationships") setRelationshipTargetId(null);
    if (tabId !== "contracts") setEngagementTargetId(null);
    if (tabId !== "signals") setSignalTargetId(null);
    setActiveTab(tabId);
  };
  const handleOpenTechnology = (technologyId) => {
    setRelationshipTargetId(null);
    setEngagementTargetId(null);
    setSignalTargetId(null);
    setTechnologyTargetId(technologyId);
    setActiveTab("technologies");
  };
  const handleOpenRelationship = (relationshipId) => {
    setTechnologyTargetId(null);
    setEngagementTargetId(null);
    setSignalTargetId(null);
    setRelationshipTargetId(relationshipId);
    setActiveTab("relationships");
  };
  const handleOpenEngagement = (engagementId) => {
    setTechnologyTargetId(null);
    setRelationshipTargetId(null);
    setSignalTargetId(null);
    setEngagementTargetId(engagementId);
    setActiveTab("contracts");
  };
  const handleOpenSignal = (signalId) => {
    setTechnologyTargetId(null);
    setRelationshipTargetId(null);
    setEngagementTargetId(null);
    setSignalTargetId(signalId);
    setActiveTab("signals");
  };

  return (
    <div className={styles.companyDemo}>
      <CompanySearchToolbar />

      <div className={styles.companyProfile}>
        <CompanyHeader
          company={company}
          companyLists={companyLists}
          memberListIds={memberListIds}
          onToggleMembership={(listId, included) => onToggleMembership?.(listId, company.id, included)}
          onCreateList={(name) => onCreateList?.({ name, companyIds: [company.id] })}
        />

        <CompanyNavigation activeTab={activeTab} onTabChange={handleTabChange} />

        <div
          role="tabpanel"
          id={`company-panel-${activeTab}`}
          aria-labelledby={`company-tab-${activeTab}`}
          className={styles.companyPanel}
        >
          {activeTab === "overview" ? (
            <CompanyOverview
              company={company}
              onViewSignals={() => handleTabChange("signals")}
              onOpenSignal={handleOpenSignal}
            />
          ) : activeTab === "financials" ? (
            <CompanyFinancials company={company} />
          ) : activeTab === "technologies" ? (
            <CompanyTechnologies
              company={company}
              initialSelectedTechnologyId={technologyTargetId}
              onOpenSignal={handleOpenSignal}
            />
          ) : activeTab === "relationships" ? (
            <CompanyRelationships
              company={company}
              initialSelectedRelationshipId={relationshipTargetId}
              onOpenTechnology={handleOpenTechnology}
              onOpenEngagement={handleOpenEngagement}
              onOpenSignal={handleOpenSignal}
            />
          ) : activeTab === "contracts" ? (
            <CompanyContracts
              company={company}
              initialSelectedEngagementId={engagementTargetId}
              onOpenRelationship={handleOpenRelationship}
              onOpenTechnology={handleOpenTechnology}
              onOpenSignal={handleOpenSignal}
            />
          ) : activeTab === "signals" ? (
            <CompanySignals
              company={company}
              initialSelectedSignalId={signalTargetId}
              onOpenTechnology={handleOpenTechnology}
              onOpenRelationship={handleOpenRelationship}
              onOpenEngagement={handleOpenEngagement}
            />
          ) : activeTab === "people" ? (
            <CompanyPeople company={company} />
          ) : (
            <div className={styles.tabPlaceholder}>
              <h3>{t(activeTabDefinition.label)}</h3>
              <p>{t("This demonstration section is not available yet.")}</p>
            </div>
          )}
        </div>

        <p className={styles.demoDisclaimer}>
          <Info size={13} aria-hidden="true" />
          {t("Illustrative data for demonstration only.")}
        </p>
      </div>
    </div>
  );
}
