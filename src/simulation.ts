import { ReputationEngine } from "./engine";
import { ActionType, User, CONFIG } from "./types";

/**
 * RankCore Simulation Demo
 * This file demonstrates the reputation engine in action, showing:
 * 1. Normal growth
 * 2. Tier transitions
 * 3. Anti-abuse triggers (rate limiting, diminishing returns)
 * 4. Decay over time
 */

function logUser(user: User, note: string) {
  console.log(`--- [${note}] ---`);
  console.log(`User: ${user.username} | Score: ${user.reputationScore} | Tier: ${user.tier}`);
  if (user.history.length > 0) {
    const last = user.history[user.history.length - 1];
    console.log(`Last Action: ${last.type} | Change: ${last.finalScore} | Reason: ${last.reason || "N/A"}`);
  }
  console.log("");
}

async function runSimulation() {
  console.log("Starting RankCore System Simulation...\n");

  // 1. Setup
  let alice = ReputationEngine.createUser("u1", "Alice");
  let bob = ReputationEngine.createUser("u2", "Bob");
  let now = Date.now();

  logUser(alice, "Initial State");

  // 2. Normal Activity
  console.log("Alice starts contributing...");
  for (let i = 0; i < 3; i++) {
    const result = ReputationEngine.processAction(alice, ActionType.CREATE_POST, now + i * 1000);
    alice = result.updatedUser;
  }
  logUser(alice, "After 3 Posts");

  // 3. Tier Transition
  console.log("Alice receives massive engagement...");
  // Simulate 50 likes (over threshold for ACTIVE tier)
  for (let i = 0; i < 50; i++) {
    const result = ReputationEngine.processAction(alice, ActionType.RECEIVE_LIKE, now + 10000 + i * 100);
    alice = result.updatedUser;
  }
  logUser(alice, "After Engagement (Tier Change Expected)");

  // 4. Anti-Abuse: Diminishing Returns
  console.log("Alice tries to farm reputation by commenting rapidly...");
  for (let i = 0; i < 10; i++) {
    const result = ReputationEngine.processAction(alice, ActionType.CREATE_COMMENT, now + 20000 + i * 100);
    alice = result.updatedUser;
    if (i >= 5) {
        console.log(`Comment ${i+1} result: ${result.record.finalScore} points (Reason: ${result.record.reason})`);
    }
  }
  logUser(alice, "After Comment Spamming");

  // 5. Anti-Abuse: Repeat Interaction
  console.log("Alice and Bob try to 'like' each other's posts repeatedly...");
  const firstLike = ReputationEngine.processAction(alice, ActionType.RECEIVE_LIKE, now + 30000, bob.id);
  alice = firstLike.updatedUser;
  console.log(`First like from Bob: ${firstLike.record.finalScore} points`);

  const secondLike = ReputationEngine.processAction(alice, ActionType.RECEIVE_LIKE, now + 30100, bob.id);
  alice = secondLike.updatedUser;
  console.log(`Second like from Bob (within same hour): ${secondLike.record.finalScore} points (Reason: ${secondLike.record.reason})`);
  logUser(alice, "After Interaction Farming Attempt");

  // 6. Decay
  console.log("Alice goes on vacation for 10 days...");
  const TEN_DAYS_MS = 10 * 24 * 60 * 60 * 1000;
  const vacationEnd = now + 40000 + TEN_DAYS_MS;
  
  // Alice performs one action after 10 days. Decay should be applied BEFORE this action.
  const returnAction = ReputationEngine.processAction(alice, ActionType.CREATE_POST, vacationEnd);
  alice = returnAction.updatedUser;
  
  console.log("Alice returns and makes a post.");
  // Show history to see the decay record
  const decayRecord = alice.history[alice.history.length - 2];
  console.log(`Decay applied: ${decayRecord.finalScore} points | Reason: ${decayRecord.reason}`);
  logUser(alice, "After Inactivity Decay");

  console.log("Simulation Complete.");
}

runSimulation().catch(console.error);
