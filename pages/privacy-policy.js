import LegalDocument from "../components/common/LegalDocument";
import {
  PRIVACY_INTRODUCTION,
  PRIVACY_SECTIONS,
} from "../data/legalDocuments";

export default function PrivacyPolicyPage() {
  return (
    <LegalDocument
      title="Privacy Policy"
      introduction={PRIVACY_INTRODUCTION}
      sections={PRIVACY_SECTIONS}
    />
  );
}
