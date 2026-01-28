# RankCore: Reputation and Ranking Engine

RankCore is a rigorous, modular reputation scoring system designed for community platforms. It focuses on systems thinking, incentive design, and abuse prevention.

## 1. Problem Statement
Community platforms often struggle with "quality drift" and "reputation farming." Simple count-based systems (e.g., total likes) are easily gamed by bots or coordinated groups, leading to a loss of trust in the platform's ranking. RankCore solves this by introducing a multi-layered scoring engine that prioritizes consistent, high-quality contribution while penalizing low-effort or manipulative behavior.

## 2. Design Goals
- **Determinism:** Given the same user history and action, the resulting score must always be the same.
- **Transparency:** Every score change includes a "reason" and "base vs final" breakdown.
- **Resilience:** Built-in protection against common attack vectors like spamming and circle-jerking.
- **Simplicity:** No complex machine learning; just clean, explainable logic.

## 3. Scoring Rules
Actions have base scores defined in `src/types.ts`:
- `CREATE_POST`: +10 (High effort)
- `CREATE_COMMENT`: +5 (Medium effort)
- `RECEIVE_LIKE`: +2 (Peer validation)
- `RECEIVE_REPLY`: +3 (Engagement value)
- `MODERATION_PENALTY`: -50 (High friction for bad actors)

**Reasoning:** High-effort actions (posts) are valued more than passive engagement (likes). Negative scores for moderation are heavy to ensure that "bad behavior" is significantly harder to recover from than "good behavior" is to build.

## 4. Anti-Abuse Strategies
Abuse prevention is handled in `src/abusePrevention.ts` using three primary layers:

1. **Rate Limiting:** Users are capped at 20 reputation-gaining actions per hour. This prevents automated scripts from flooding the system.
2. **Diminishing Returns:** Repeatedly performing the same action (e.g., spamming 100 comments) yields decreasing rewards. After 5 occurrences in a window, the reward multiplier drops linearly (1.0 -> 0.8 -> 0.6...).
3. **Repeat Interaction Protection:** A user cannot gain reputation twice from the same peer within the same time window. This prevents "I like yours, you like mine" farming circles.

**Tradeoffs:** While these rules protect the system, they might occasionally frustrate "power users" who contribute naturally at high speeds. The thresholds are configurable to balance safety vs. user experience.

## 5. Decay Logic
Reputation is not permanent; it reflects current community standing. 
- **Inactivity Threshold:** 7 days.
- **Decay Rate:** 1% of total score per day of inactivity beyond the threshold.

**Reasoning:** Decay ensures that the "Trusted" and "Moderator-Eligible" tiers are occupied by *currently* active members, not just those who were active years ago. It also provides a natural "rebound" for users who were previously penalized, as the impact of old scores fades.

## 6. Tier System
Tiers are derived dynamically from the current score:
- **New:** 0+ (Basic access)
- **Active:** 100+ (Participatory access)
- **Trusted:** 500+ (High trust, lower friction)
- **Moderator-Eligible:** 2000+ (Eligible for community governance)

## 7. Limitations & Future Improvements
- **Contextual Sentiment:** Currently, all comments are +5. A real system would use sentiment analysis or peer-weighted scoring (e.g., a "Trusted" user's like is worth more than a "New" user's like).
- **Identity Verification:** This system assumes unique users. In reality, Sybil attacks (creating many accounts) would require integration with phone/email verification or Proof-of-Personhood protocols.
- **Storage:** This prototype uses in-memory history. A production system would use a time-series database (e.g., TimescaleDB) to efficiently query interaction windows.

## 8. Running the Demo
```bash
npx ts-node src/simulation.ts
```
*(Note: Requires `ts-node` or compilation with `tsc`)*
