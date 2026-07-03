/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { UserNode, PointsLogEntry, PayoutHistoryEntry } from "./src/types";
import { PayoutEngine, FormulaResolver } from "./src/payout-engine";

async function runSimulation() {
  console.log("======================================================================");
  console.log("🚀 [TEST RUN] STARTING NEFIS MERTEBELERI CAREER PROMOTION & COMMISSION DEPTH TEST");
  console.log("======================================================================");

  // 1. Initialize our virtual database Map
  const usersDb = new Map<string, UserNode>();
  const pointsLogDb: PointsLogEntry[] = [];
  const payoutHistoryDb: PayoutHistoryEntry[] = [];

  // Create Top Leader: İnsan-ı Kamil (Level 10)
  const topLeaderId = "LEADER_10";
  const topLeader: UserNode = {
    id: topLeaderId,
    name: "Kamil Bey",
    username: "insan_i_kamil_lider",
    email: "kamil@mlm.com",
    parent_id: null,
    upline_id: null,
    left_child_id: null,
    right_child_id: null,
    position: "LEFT",
    joined_at: new Date("2026-01-01").toISOString(),
    personal_pv: 1000,
    group_pv_left: 0,
    group_pv_right: 0,
    career_level: 10, // İnsan-ı Kamil
    direct_references: 25,
    total_team_ciro: 750000
  };
  usersDb.set(topLeaderId, topLeader);

  // Create an Intermediate Member: Mülhime (Level 1) at level 5
  const mulhimeId = "MULHIME_5";
  const mulhime: UserNode = {
    id: mulhimeId,
    name: "Mülhime Hanım",
    username: "mulhime_user",
    email: "mulhime@mlm.com",
    parent_id: topLeaderId, // Level 1 (Direct child of Kamil)
    upline_id: topLeaderId,
    left_child_id: null,
    right_child_id: null,
    position: "LEFT",
    joined_at: new Date("2026-01-02").toISOString(),
    personal_pv: 100,
    group_pv_left: 0,
    group_pv_right: 0,
    career_level: 1, // Mülhime (Limit: 10 lines)
    direct_references: 2,
    total_team_ciro: 600
  };
  usersDb.set(mulhimeId, mulhime);
  topLeader.left_child_id = mulhimeId;

  // Now, dynamically generate 500 depth levels of downlines to build the chain!
  console.log("⚡ Building a 500-level deep Unilevel Sponsor chain...");
  let lastParentId = mulhimeId;
  for (let i = 1; i <= 500; i++) {
    const childId = `USER_DEPTH_${i}`;
    const childNode: UserNode = {
      id: childId,
      name: `Affiliate Depth ${i}`,
      username: `affiliate_depth_${i}`,
      email: `depth_${i}@mlm.com`,
      parent_id: lastParentId,
      upline_id: lastParentId,
      left_child_id: null,
      right_child_id: null,
      position: "LEFT",
      joined_at: new Date(new Date("2026-01-02").getTime() + i * 60000).toISOString(),
      personal_pv: 100,
      group_pv_left: 0,
      group_pv_right: 0,
      career_level: 1, // Level 1 (Mülhime)
      direct_references: 0,
      total_team_ciro: 0
    };
    usersDb.set(childId, childNode);
    
    // Connect previous parent's left child
    const parentNode = usersDb.get(lastParentId);
    if (parentNode) {
      parentNode.left_child_id = childId;
    }

    lastParentId = childId;
  }

  const sellerId = `USER_DEPTH_500`;
  console.log(`✅ Tree fully built. Seller is: ${sellerId} at depth 500.`);

  // 2. Instantiate PayoutEngine with FormulaResolver
  const resolver = new FormulaResolver();
  const engine = new PayoutEngine(resolver);

  // 3. Trigger a Sale of $100 (100 PV) on USER_DEPTH_500
  const payload = {
    sale_id: "SALE-500-DEPTH",
    user_id: sellerId,
    amount: 100,
    pv_amount: 100,
    model_type: "unilevel" as const,
    product_name: "Premium SaaS Enterprise Licence",
    apiKey: "mlm_secret_key_2026"
  };

  console.log("\n💰 [SIMULATION] Executing Sale transaction on seller at depth 500...");
  const response = engine.calculateWithTransaction(payload, usersDb, pointsLogDb, payoutHistoryDb);

  console.log(`\nTransaction Status: ${response.status.toUpperCase()}`);
  
  // 4. Trace the results and print the logs
  console.log("\n🧾 [COMMISSION LEDGER ENTRIES]");
  response.payouts.forEach(p => {
    const user = usersDb.get(p.user_id);
    const careerName = user ? (user.career_level === 10 ? "İnsan-ı Kamil" : "Mülhime") : "Unknown";
    console.log(`- User ID: ${p.user_id} (${user?.username || "Unknown"} | Career: ${careerName}) earned $${p.amount} [Type: ${p.type}]`);
    console.log(`  Details: ${p.rule_details}`);
  });

  console.log("\n📋 [TRANSACTION STEPS & ARCHITECTURE LOGS]");
  response.transaction_logs?.forEach(l => {
    if (l.message.includes("Career") || l.message.includes("Unilevel") || l.message.includes("locked")) {
      console.log(`[${l.type}] ${l.message}`);
    }
  });

  console.log("\n🔎 [DEPTH EVALUATION ANALYTICS]");
  // Let's assert that Kamil Bey (topLeader) got his difference bonus because depth limit is unlimited (Infinity)
  const topLeaderPayout = response.payouts.find(p => p.user_id === topLeaderId);
  const mulhimePayout = response.payouts.find(p => p.user_id === mulhimeId);

  if (topLeaderPayout) {
    console.log(`✅ Kamil Bey (İnsan-ı Kamil) successfully earned commission from 500. depth because his monolineDepthLimit is UNLIMITED!`);
  } else {
    console.log(`❌ FAIL: Kamil Bey did not receive his commission!`);
  }

  if (mulhimePayout) {
    console.log(`❌ FAIL: Mülhime Hanım earned commission at depth 500, which exceeds her 10-level limit!`);
  } else {
    console.log(`✅ Mülhime Hanım (Level 1) was SAFELY and dynamically bypassed from depth 500 payout because her limit is 10 levels. Perfect alignment of Career constraints!`);
  }

  console.log("======================================================================");
}

runSimulation();
