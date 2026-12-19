import LegalDocument from "../features/marketing/pages/LegalDocument";
import {
  TERMS_INTRODUCTION,
  TERMS_SECTIONS,
} from "../features/marketing/data/legalDocuments";

export default function TermsOfServicePage() {
  return (
    <LegalDocument
      title="Terms of Service"
      introduction={TERMS_INTRODUCTION}
      sections={TERMS_SECTIONS}
    />
  );
}
