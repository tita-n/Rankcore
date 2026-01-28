import { User, ActionType, CONFIG, InteractionRecord } from "./types";

/**
 * Checks if an action should be filtered or adjusted based on anti-abuse rules.
 */
export function evaluateAbuse(
  user: User,
  actionType: ActionType,
  timestamp: number,
  targetUserId?: string
): { allowed: boolean; multiplier: number; reason?: string } {
  const windowStart = timestamp - CONFIG.ABUSE.WINDOW_MS;
  const recentHistory = user.history.filter((h) => h.timestamp >= windowStart);

  // 1. Rate Limiting: Max actions per window
  if (recentHistory.length >= CONFIG.ABUSE.MAX_ACTIONS_PER_WINDOW) {
    return { 
      allowed: false, 
      multiplier: 0, 
      reason: "Rate limit exceeded for the current time window." 
    };
  }

  // 2. Repeat Interaction Protection
  // If this action involves another user, check if they've interacted recently.
  if (targetUserId) {
    const previousInteraction = recentHistory.find(
      (h) => h.targetUserId === targetUserId && h.type === actionType
    );
    if (previousInteraction) {
      return {
        allowed: true,
        multiplier: CONFIG.ABUSE.REPEAT_INTERACTION_PENALTY_FACTOR,
        reason: "Repeated interaction with the same user provides no reputation gain."
      };
    }
  }

  // 3. Diminishing Returns for same action type
  const sameTypeCount = recentHistory.filter((h) => h.type === actionType).length;
  if (sameTypeCount >= CONFIG.ABUSE.DIMINISHING_RETURNS_THRESHOLD) {
    // Linear decay of multiplier after threshold
    // e.g., if threshold is 5, 6th action gets 0.8x, 7th gets 0.6x, etc.
    const excess = sameTypeCount - CONFIG.ABUSE.DIMINISHING_RETURNS_THRESHOLD + 1;
    const multiplier = Math.max(0, 1 - excess * 0.2);
    
    return {
      allowed: true,
      multiplier,
      reason: multiplier === 0 
        ? "Action frequency too high; reputation gain suspended." 
        : `Diminishing returns applied (multiplier: ${multiplier.toFixed(2)})`
    };
  }

  return { allowed: true, multiplier: 1 };
}
