import LegalDocument from "../features/marketing/pages/LegalDocument";
import {
  PRIVACY_INTRODUCTION,
  PRIVACY_SECTIONS,
} from "../features/marketing/data/legalDocuments";

export default function PrivacyPolicyPage() {
  return (
    <LegalDocument
      title="Privacy Policy"
      introduction={PRIVACY_INTRODUCTION}
      sections={PRIVACY_SECTIONS}
    />
  );
}
