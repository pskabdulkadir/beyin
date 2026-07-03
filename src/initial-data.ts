/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { UserNode } from "./types";

export const DEFAULT_USERS: UserNode[] = [
  {
    id: "101",
    name: "Sultan (Admin)",
    username: "sultan_root",
    email: "sultan@mlmengine.io",
    parent_id: null,
    upline_id: null,
    joined_at: "2026-01-01T09:00:00Z",
    personal_pv: 500,
    career_level: 1,
    direct_references: 2,
    total_team_ciro: 400
  },
  {
    id: "102",
    name: "Alice Vance",
    username: "alice_v",
    email: "alice@vance.io",
    parent_id: "101",
    upline_id: "101",
    joined_at: "2026-01-10T10:15:00Z",
    personal_pv: 200,
    career_level: 1,
    direct_references: 2,
    total_team_ciro: 400
  },
  {
    id: "103",
    name: "Bob Sterling",
    username: "bob_s",
    email: "bob@sterling.org",
    parent_id: "101",
    upline_id: "101",
    joined_at: "2026-01-12T14:30:00Z",
    personal_pv: 250,
    career_level: 1,
    direct_references: 2,
    total_team_ciro: 0
  },
  {
    id: "104",
    name: "Charlie Brown",
    username: "charlie_b",
    email: "charlie@brown.net",
    parent_id: "102",
    upline_id: "102",
    joined_at: "2026-01-18T11:00:00Z",
    personal_pv: 150,
    career_level: 1,
    direct_references: 1,
    total_team_ciro: 150
  },
  {
    id: "105",
    name: "David Miller",
    username: "david_m",
    email: "david@miller.co",
    parent_id: "102",
    upline_id: "102",
    joined_at: "2026-01-20T16:45:00Z",
    personal_pv: 100,
    career_level: 1,
    direct_references: 0,
    total_team_ciro: 0
  },
  {
    id: "106",
    name: "Emma Watson",
    username: "emma_w",
    email: "emma@watson.me",
    parent_id: "103",
    upline_id: "103",
    joined_at: "2026-02-01T09:30:00Z",
    personal_pv: 300,
    career_level: 1,
    direct_references: 0,
    total_team_ciro: 0
  },
  {
    id: "107",
    name: "Frank Castle",
    username: "frank_c",
    email: "frank@castle.com",
    parent_id: "103",
    upline_id: "103",
    joined_at: "2026-02-05T13:10:00Z",
    personal_pv: 180,
    career_level: 1,
    direct_references: 0,
    total_team_ciro: 0
  },
  {
    id: "108",
    name: "Grace Hopper",
    username: "grace_h",
    email: "grace@hopper.edu",
    parent_id: "104",
    upline_id: "104",
    joined_at: "2026-02-15T10:00:00Z",
    personal_pv: 120,
    career_level: 1,
    direct_references: 0,
    total_team_ciro: 0
  }
];

export const DEFAULT_POINTS_LOG = [
  {
    id: "PL-1",
    sale_id: "S-1001",
    user_id: "108",
    amount: 150,
    pv_amount: 120,
    product_name: "Starter Business Kit",
    timestamp: "2026-02-15T10:05:00Z"
  },
  {
    id: "PL-2",
    sale_id: "S-1002",
    user_id: "105",
    amount: 250,
    pv_amount: 200,
    product_name: "Premium Product Bundle",
    timestamp: "2026-02-20T11:45:00Z"
  }
];

export const DEFAULT_PAYOUT_HISTORY = [
  {
    id: "PAY-1",
    sale_id: "S-1001",
    user_id: "104",
    amount: 12.00,
    currency: "USD",
    model_type: "UNILEVEL" as const,
    rule_details: "Unilevel Level 1 Bonus: 10% of 120 PV from direct/indirect referral 108.",
    timestamp: "2026-02-15T10:05:05Z"
  },
  {
    id: "PAY-2",
    sale_id: "S-1001",
    user_id: "102",
    amount: 6.00,
    currency: "USD",
    model_type: "UNILEVEL" as const,
    rule_details: "Unilevel Level 2 Bonus: 5% of 120 PV from direct/indirect referral 108.",
    timestamp: "2026-02-15T10:05:05Z"
  }
];
