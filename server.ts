/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { DEFAULT_USERS, DEFAULT_POINTS_LOG, DEFAULT_PAYOUT_HISTORY } from "./src/initial-data";
import { UserNode, PointsLogEntry, PayoutHistoryEntry, PayoutRequestPayload } from "./src/types";
import { FormulaResolver, PayoutEngine } from "./src/payout-engine";
import { ProductService } from "./src/product-service";
import fs from "fs";

// Keep in-memory store
let usersDb = new Map<string, UserNode>();
let pointsLogDb: PointsLogEntry[] = [];
let payoutHistoryDb: PayoutHistoryEntry[] = [];
let transactionLogsDb: any[] = [];

// Initialize Formula Engine and Payout Orchestrator
const formulaResolver = new FormulaResolver();
const payoutEngine = new PayoutEngine(formulaResolver);

const DEFAULT_API_KEY = "mlm_secret_key_2026";

function resetDb() {
  usersDb.clear();
  DEFAULT_USERS.forEach((u) => {
    usersDb.set(u.id, { ...u });
  });
  pointsLogDb = [...DEFAULT_POINTS_LOG];
  payoutHistoryDb = [...DEFAULT_PAYOUT_HISTORY];
  transactionLogsDb = [
    {
      timestamp: new Date().toISOString(),
      type: "INFO",
      message: "[SYSTEM-INIT] MLM Engine virtual transaction logs and ACID simulator initialized."
    }
  ];
}

// Initial DB seed
resetDb();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Endpoints First
  
  // 1. Reset Database
  app.post("/api/reset", (req, res) => {
    resetDb();
    res.json({ status: "success", message: "Database reset to initial template schema successfully." });
  });

  // 2. Get Users Tree
  app.get("/api/users", (req, res) => {
    res.json(Array.from(usersDb.values()));
  });

  // 2.5 Get Transaction Step Logs for Real-time feed
  app.get("/api/transaction-logs", (req, res) => {
    res.json(transactionLogsDb);
  });

  // 3. Create User (Dynamic placement)
  app.post("/api/users", (req, res) => {
    const { id, name, username, email, parent_id } = req.body;
    
    if (!id || !name || !username || !email) {
      return res.status(400).json({ error: "Missing required fields: id, name, username, email" });
    }

    if (usersDb.has(id)) {
      return res.status(400).json({ error: `User with ID ${id} already exists` });
    }

    const newUser: UserNode = {
      id,
      name,
      username,
      email,
      parent_id: parent_id || null,
      upline_id: parent_id || null,
      joined_at: new Date().toISOString(),
      personal_pv: 0,
      career_level: 1,
      direct_references: 0,
      total_team_ciro: 0
    };

    // If there is a parent, handle linkage (increment reference count only, no binary legs)
    if (parent_id) {
      const parent = usersDb.get(parent_id);
      if (!parent) {
        return res.status(404).json({ error: `Sponsor user ${parent_id} not found` });
      }

      // Increment parent's direct references count
      parent.direct_references = (parent.direct_references || 0) + 1;
    }

    usersDb.set(id, newUser);
    res.status(201).json({ status: "success", user: newUser });
  });

  // 4. Get Points Log
  app.get("/api/points-log", (req, res) => {
    res.json(pointsLogDb);
  });

  // 5. Get Payout History
  app.get("/api/payouts", (req, res) => {
    res.json(payoutHistoryDb);
  });

  // 6. Get SQL DDL schema file
  app.get("/api/sql-schema", (req, res) => {
    try {
      const sqlContent = fs.readFileSync(path.join(process.cwd(), "src", "schema.sql"), "utf-8");
      res.json({ sql: sqlContent });
    } catch (err: any) {
      res.status(500).json({ error: "Failed to read SQL schema file" });
    }
  });

  // 7. Get Formula configurations
  app.get("/api/config", (req, res) => {
    res.json(formulaResolver.getConfig());
  });

  // 8. Update Formula configuration dynamically
  app.post("/api/config", (req, res) => {
    const { key, value } = req.body;
    try {
      formulaResolver.updateFormula(key, parseFloat(value));
      res.json({ status: "success", config: formulaResolver.getConfig() });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  // 9. Get compiled Closure Table entries
  app.get("/api/closures", (req, res) => {
    try {
      const closures = PayoutEngine.buildClosureTable(usersDb);
      res.json(closures);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // 9.5 Get Products and Update Product Prices (Dynamic, Read-only lookup)
  app.get("/api/products", (req, res) => {
    res.json(ProductService.getAll());
  });

  app.post("/api/products/price", (req, res) => {
    const { productId, price } = req.body;
    try {
      const updated = ProductService.updatePrice(productId, Number(price));
      res.json({ status: "success", product: updated });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  // 10. Blackbox Payout Calculation with ACID Transactions & Lock Simulation
  app.post("/api/payouts/calculate", (req, res) => {
    const {
      sale_id,
      user_id,
      amount,
      pv_amount,
      product_id,
      model_type,
      product_name,
      apiKey,
      simulateError
    } = req.body;

    // API Key authentication (Can be query, header, or body)
    const clientApiKey = req.headers["x-api-key"] || apiKey;
    if (clientApiKey !== DEFAULT_API_KEY) {
      return res.status(401).json({
        status: "error",
        error: "Unauthorized: Invalid or missing API Key. Use 'mlm_secret_key_2026'."
      });
    }

    // Amount & PV are optional only if product_id is supplied
    if (!sale_id || !user_id || !model_type || (!product_id && (amount === undefined || pv_amount === undefined))) {
      return res.status(400).json({
        status: "error",
        error: "Missing required payload fields. Provide either 'product_id' or ('amount', 'pv_amount') along with sale_id, user_id, and model_type."
      });
    }

    const seller = usersDb.get(user_id);
    if (!seller) {
      return res.status(404).json({
        status: "error",
        error: `Sales owner user with ID ${user_id} not found in tree.`
      });
    }

    // Call calculation with transaction
    const response = payoutEngine.calculateWithTransaction(
      { sale_id, user_id, amount, pv_amount, product_id, model_type, product_name, apiKey },
      usersDb,
      pointsLogDb,
      payoutHistoryDb,
      !!simulateError
    );

    if (response.transaction_logs) {
      transactionLogsDb.unshift(...response.transaction_logs);
      if (transactionLogsDb.length > 500) {
        transactionLogsDb = transactionLogsDb.slice(0, 500);
      }
    }

    if (response.status === "error") {
      return res.status(400).json(response);
    }
    return res.json(response);
  });

  // Vite Integration for Assets and Frontend
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
