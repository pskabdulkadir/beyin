-- ====================================================================
-- SYSTEM ARCHITECTURE SQL DDL: RELATIONAL SCHEMA (POSTGRESQL)
-- MODEL: CLOSURE TABLE FOR UNLIMITED DEPTH HIERARCHY
-- CONCURRENCY CONTROL: ACCUMULATIONS & COMMISSIONS VIA SELECT FOR UPDATE
-- ====================================================================

-- 1. Core Users Table
CREATE TABLE users (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Cache legs for high-speed queries
    personal_pv NUMERIC(12, 2) DEFAULT 0.00,
    group_pv_left NUMERIC(12, 2) DEFAULT 0.00,
    group_pv_right NUMERIC(12, 2) DEFAULT 0.00,
    
    -- Tree leaf references
    left_child_id VARCHAR(50) REFERENCES users(id) ON DELETE SET NULL,
    right_child_id VARCHAR(50) REFERENCES users(id) ON DELETE SET NULL
);

-- 2. Closure Table for Multi-Level Hierarchy
-- Avoids slow nested/recursive queries of adjacency list models.
-- Enables fetching entire sponsor lines or downline subtrees in a single SELECT.
CREATE TABLE closure_table (
    ancestor_id VARCHAR(50) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    descendant_id VARCHAR(50) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    depth INTEGER NOT NULL,
    PRIMARY KEY (ancestor_id, descendant_id)
);

-- Index for speedy subtree lookups
CREATE INDEX idx_closure_descendant ON closure_table(descendant_id);
CREATE INDEX idx_closure_ancestor ON closure_table(ancestor_id);

-- 3. Points Log Ledger (Sales Transactions)
CREATE TABLE points_log (
    id VARCHAR(50) PRIMARY KEY,
    sale_id VARCHAR(50) NOT NULL,
    user_id VARCHAR(50) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    amount NUMERIC(12, 2) NOT NULL,
    pv_amount NUMERIC(12, 2) NOT NULL,
    product_name VARCHAR(150) NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Payout History (Commissions Ledger)
CREATE TABLE payout_history (
    id VARCHAR(50) PRIMARY KEY,
    sale_id VARCHAR(50) NOT NULL,
    user_id VARCHAR(50) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    amount NUMERIC(12, 2) NOT NULL,
    currency VARCHAR(10) DEFAULT 'USD',
    model_type VARCHAR(20) NOT NULL, -- 'BINARY', 'UNILEVEL', 'MATRIX', 'MONOLINE'
    rule_details TEXT NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Dynamic Formula Configurations Table
-- Eliminates hardcoded rates in calculation modules.
-- Configuration parameters are updated in runtime without code redeployment.
CREATE TABLE formula_config (
    rule_key VARCHAR(50) PRIMARY KEY,
    rule_name VARCHAR(100) NOT NULL,
    formula_value NUMERIC(6, 4) NOT NULL, -- e.g., 0.1000 for 10%
    description TEXT
);

-- Seed initial formula values
INSERT INTO formula_config (rule_key, rule_name, formula_value, description) VALUES
('BINARY_MATCHING_RATE', 'Binary Weak Leg Matching Percentage', 0.1000, 'Percentage paid on matching weak leg volume'),
('UNILEVEL_LV1_RATE', 'Unilevel Level 1 Direct Sponsor Percentage', 0.1000, 'Commission on level 1 referrals'),
('UNILEVEL_LV2_RATE', 'Unilevel Level 2 Indirect Referral Percentage', 0.0500, 'Commission on level 2 referrals'),
('UNILEVEL_LV3_RATE', 'Unilevel Level 3 Indirect Referral Percentage', 0.0300, 'Commission on level 3 referrals'),
('UNILEVEL_LV4_RATE', 'Unilevel Level 4 Indirect Referral Percentage', 0.0200, 'Commission on level 4 referrals'),
('UNILEVEL_LV5_RATE', 'Unilevel Level 5 Indirect Referral Percentage', 0.0100, 'Commission on level 5 referrals'),
('MATRIX_FLAT_RATE', 'Matrix Downline Flat Reward Percentage', 0.0400, 'Flat bonus up to depth 5 in structural matrix cells'),
('MONOLINE_LEVEL_RATE', 'Monoline Preceding Affiliate Percentage', 0.0200, 'Bonus paid to preceding chronologically joined nodes');

-- ====================================================================
-- ADVANCED QUERIES & CONCURRENCY IMPLEMENTATION GUIDANCE
-- ====================================================================

-- Query A: Get All Ancestors (Upline Lineage) for a specific Member
-- In our engine, this retrieves all users who should receive level/payout bonuses.
-- SELECT u.*, c.depth 
-- FROM users u
-- JOIN closure_table c ON u.id = c.ancestor_id
-- WHERE c.descendant_id = :member_id AND c.depth > 0
-- ORDER BY c.depth ASC;

-- Query B: Race-Condition & Double-Spending Prevention Lock (FOR UPDATE)
-- Acquires a row-level lock on the specified users during transaction.
-- Locks the records until transaction COMMIT or ROLLBACK is called.
-- BEGIN;
-- SELECT id, personal_pv, group_pv_left, group_pv_right 
-- FROM users 
-- WHERE id IN (SELECT ancestor_id FROM closure_table WHERE descendant_id = :member_id)
-- FOR UPDATE;
-- ... [Calculate bonus, insert payout_history, update users group_pv legs] ...
-- COMMIT;
