export function hasFinancialValue(value) {
  return typeof value === "number" && Number.isFinite(value);
}

export function getFinancialHealthTone(score) {
  if (!hasFinancialValue(score)) return "missing";
  if (score >= 90) return "excellent";
  if (score >= 75) return "strong";
  if (score >= 50) return "moderate";
  if (score >= 25) return "weak";
  return "critical";
}

export function clampScore(score) {
  return Math.min(100, Math.max(0, score));
}
