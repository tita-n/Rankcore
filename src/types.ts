/**
 * User reputation tiers
 */
export enum ReputationTier {
  NEW = "New",
  ACTIVE = "Active",
  TRUSTED = "Trusted",
  MODERATOR_ELIGIBLE = "Moderator-Eligible",
}

/**
 * Types of actions that can affect reputation
 */
export enum ActionType {
  CREATE_POST = "CREATE_POST",
  CREATE_COMMENT = "CREATE_COMMENT",
  RECEIVE_LIKE = "RECEIVE_LIKE",
  RECEIVE_REPLY = "RECEIVE_REPLY",
  MODERATION_PENALTY = "MODERATION_PENALTY",
}

/**
 * Record of a single interaction for anti-abuse tracking
 */
export interface InteractionRecord {
  timestamp: number;
  type: ActionType;
  targetUserId?: string; // Who was interacted with
  baseScore: number;
  finalScore: number;
  reason?: string;
}

/**
 * Core User Model
 */
export interface User {
  id: string;
  username: string;
  reputationScore: number;
  tier: ReputationTier;
  lastActivityAt: number; // Unix timestamp
  history: InteractionRecord[];
}

/**
 * System configuration constants
 */
export const CONFIG = {
  // Tier Thresholds
  TIERS: {
    ACTIVE: 100,
    TRUSTED: 500,
    MODERATOR_ELIGIBLE: 2000,
  },
  
  // Base Scores
  SCORES: {
    [ActionType.CREATE_POST]: 10,
    [ActionType.CREATE_COMMENT]: 5,
    [ActionType.RECEIVE_LIKE]: 2,
    [ActionType.RECEIVE_REPLY]: 3,
    [ActionType.MODERATION_PENALTY]: -50,
  },

  // Anti-Abuse
  ABUSE: {
    WINDOW_MS: 3600000, // 1 hour window for rate limiting
    MAX_ACTIONS_PER_WINDOW: 20,
    REPEAT_INTERACTION_PENALTY_FACTOR: 0, // No gain for repeated interactions between same users
    DIMINISHING_RETURNS_THRESHOLD: 5, // After 5 same actions in a window, start diminishing
  },

  // Decay
  DECAY: {
    INACTIVITY_THRESHOLD_MS: 86400000 * 7, // 7 days
    DECAY_RATE_PER_DAY: 0.01, // 1% decay per day of inactivity
    MIN_SCORE: 0,
  }
};
