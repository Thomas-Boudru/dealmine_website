import CompanyLogo from "../search/CompanyLogo";
import { getRelationshipLogo } from "../../../utils/companyRelationships";
import { getTechnologyInitials } from "../../../utils/companyTechnologies";

export default function RelationshipLogo({ name, large = false }) {
  const logo = getRelationshipLogo(name);

  return (
    <CompanyLogo
      size={large ? "panel" : "compact"}
      result={{
        logo: logo?.src,
        logoBackground: logo?.background,
        logoScale: logo?.scale,
        initials: getTechnologyInitials(name),
        logoColor: "#4b5563",
      }}
    />
  );
}
