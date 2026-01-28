import { ReputationTier, CONFIG } from "./types";

/**
 * Evaluates the appropriate tier for a given reputation score.
 */
export function evaluateTier(score: number): ReputationTier {
  if (score >= CONFIG.TIERS.MODERATOR_ELIGIBLE) {
    return ReputationTier.MODERATOR_ELIGIBLE;
  }
  if (score >= CONFIG.TIERS.TRUSTED) {
    return ReputationTier.TRUSTED;
  }
  if (score >= CONFIG.TIERS.ACTIVE) {
    return ReputationTier.ACTIVE;
  }
  return ReputationTier.NEW;
}
