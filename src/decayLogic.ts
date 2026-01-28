import { User, CONFIG } from "./types";

/**
 * Calculates reputation decay based on inactivity.
 * Decay is deterministic and based on the time elapsed since last activity.
 */
export function calculateDecay(user: User, currentTime: number): number {
  const idleTimeMs = currentTime - user.lastActivityAt;
  
  if (idleTimeMs <= CONFIG.DECAY.INACTIVITY_THRESHOLD_MS) {
    return 0; // No decay yet
  }

  const decayTimeMs = idleTimeMs - CONFIG.DECAY.INACTIVITY_THRESHOLD_MS;
  const decayDays = decayTimeMs / (86400000);
  
  // Calculate total decay amount: currentScore * rate * days
  // We use a simple linear decay based on the current score
  const decayAmount = user.reputationScore * CONFIG.DECAY.DECAY_RATE_PER_DAY * decayDays;
  
  return Math.max(0, Math.floor(decayAmount));
}

/**
 * Applies decay to a user's score if applicable.
 */
export function applyDecay(user: User, currentTime: number): User {
  const decayAmount = calculateDecay(user, currentTime);
  
  if (decayAmount === 0) return user;

  return {
    ...user,
    reputationScore: Math.max(CONFIG.DECAY.MIN_SCORE, user.reputationScore - decayAmount),
    // We don't update lastActivityAt here because decay itself isn't an "activity"
    history: [
      ...user.history,
      {
        timestamp: currentTime,
        type: "SYSTEM_DECAY" as any, // Internal type for tracking
        baseScore: 0,
        finalScore: -decayAmount,
        reason: `Reputation decayed due to inactivity (${(decayAmount).toFixed(0)} points)`
      }
    ]
  };
}
