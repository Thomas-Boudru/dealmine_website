import LegalDocument from "../components/common/LegalDocument";
import {
  TERMS_INTRODUCTION,
  TERMS_SECTIONS,
} from "../data/legalDocuments";

export default function TermsOfServicePage() {
  return (
    <LegalDocument
      title="Terms of Service"
      introduction={TERMS_INTRODUCTION}
      sections={TERMS_SECTIONS}
    />
  );
}
