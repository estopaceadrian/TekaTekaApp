export const ENFORCEMENT_REPORT =
  /\b(check[\s-]?points?|enforcement|enforcers?|traffic\s+enforcers?|police\s+checkpoints?)\b/i

const REVIEW_TERMS = /\b(check[\s-]?points?|\blto\b)\b/i

export function isEnforcementText(...parts: string[]): boolean {
  return parts.some((part) => ENFORCEMENT_REPORT.test(part))
}

export function mentionsReviewTerms(...parts: string[]): boolean {
  return parts.some((part) => REVIEW_TERMS.test(part))
}