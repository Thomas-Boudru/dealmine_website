import { useTranslation } from "react-i18next";

import DemoSearchToolbar from "../common/DemoSearchToolbar";

export default function CompanySearchToolbar() {
  const { t } = useTranslation();

  return <DemoSearchToolbar text={t("Search for a company...")} decorative />;
}
