// Single source of truth for the feedback-classification domain model and the
// /api/classify request/response contract. See
// openspec/changes/feedback-classification/design.md and specs/ for the authoritative spec.

/**
 * Categories every feedback item is classified into: four actionable buckets
 * plus `unclassifiable` for input that is not usable product feedback.
 */
export const CATEGORIES = [
  "bug",
  "feature-request",
  "praise",
  "pain-point",
  "unclassifiable",
] as const;
export type Category = (typeof CATEGORIES)[number];

/** Sentiment attached to each classified item. */
export const SENTIMENTS = ["positive", "neutral", "negative"] as const;
export type Sentiment = (typeof SENTIMENTS)[number];

/** Maximum number of items accepted in a single classification request. */
export const MAX_ITEMS = 100;

/** A single raw feedback item awaiting classification. */
export type FeedbackItem = {
  text: string;
};

/** A model result for one item, before it is paired with the original text. */
export type Classification = {
  category: Category;
  sentiment: Sentiment;
  rationale: string;
};

/** A feedback item plus its validated classification, as rendered by the board. */
export type ClassifiedItem = FeedbackItem & Classification;

/** Request body for POST /api/classify. */
export type ClassifyRequest = {
  items: string[];
};

/** Discriminated error codes the API can return. */
export type ClassifyErrorCode = "invalid_request" | "not_configured" | "upstream_error";

/** Success response from POST /api/classify. */
export type ClassifySuccess = {
  results: ClassifiedItem[];
};

/** Error response from POST /api/classify. */
export type ClassifyError = {
  error: {
    code: ClassifyErrorCode;
    message: string;
  };
};

export type ClassifyResponse = ClassifySuccess | ClassifyError;

/** Type guard: distinguishes the two response shapes on the client. */
export function isClassifyError(response: ClassifyResponse): response is ClassifyError {
  return "error" in response;
}
