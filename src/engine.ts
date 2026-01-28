import { User, ActionType, CONFIG, InteractionRecord } from "./types";
import { evaluateAbuse } from "./abusePrevention";
import { evaluateTier } from "./tierEvaluation";
import { applyDecay } from "./decayLogic";

/**
 * Main engine for processing actions and updating user reputation.
 */
export class ReputationEngine {
  /**
   * Processes a user action and returns the updated user state.
   * This function is pure-ish: it takes a user and returns a new user object.
   */
  public static processAction(
    user: User,
    actionType: ActionType,
    timestamp: number,
    targetUserId?: string
  ): { updatedUser: User; record: InteractionRecord } {
    // 1. First, apply any pending decay before processing new action
    let currentUser = applyDecay(user, timestamp);

    // 2. Evaluate abuse prevention
    const abuseResult = evaluateAbuse(currentUser, actionType, timestamp, targetUserId);

    if (!abuseResult.allowed) {
      const record: InteractionRecord = {
        timestamp,
        type: actionType,
        targetUserId,
        baseScore: CONFIG.SCORES[actionType],
        finalScore: 0,
        reason: abuseResult.reason || "Action blocked by anti-abuse logic."
      };
      
      return {
        updatedUser: {
          ...currentUser,
          history: this.trimHistory([...currentUser.history, record]),
          lastActivityAt: timestamp // Even blocked actions count as activity? 
                                    // Usually yes, to reset decay.
        },
        record
      };
    }

    // 3. Calculate score
    const baseScore = CONFIG.SCORES[actionType];
    const finalScore = Math.floor(baseScore * abuseResult.multiplier);

    const record: InteractionRecord = {
      timestamp,
      type: actionType,
      targetUserId,
      baseScore,
      finalScore,
      reason: abuseResult.reason
    };

    // 4. Update user state
    const newScore = Math.max(CONFIG.DECAY.MIN_SCORE, currentUser.reputationScore + finalScore);
    const newTier = evaluateTier(newScore);

    const updatedUser: User = {
      ...currentUser,
      reputationScore: newScore,
      tier: newTier,
      lastActivityAt: timestamp,
      history: this.trimHistory([...currentUser.history, record])
    };

    return { updatedUser, record };
  }

  /**
   * Keep history manageable. In a real system, this might be moved to a DB.
   */
  private static trimHistory(history: InteractionRecord[]): InteractionRecord[] {
    const MAX_HISTORY = 50;
    if (history.length <= MAX_HISTORY) return history;
    return history.slice(history.length - MAX_HISTORY);
  }

  /**
   * Factory function to create a new user
   */
  public static createUser(id: string, username: string): User {
    return {
      id,
      username,
      reputationScore: 0,
      tier: evaluateTier(0),
      lastActivityAt: Date.now(),
      history: []
    };
  }
}
