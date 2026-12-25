#!/usr/bin/env node
import { writeFileSync, mkdirSync } from "node:fs";
import { IntentAgent } from "./agent.js";
import { listAssets } from "./oneclick.js";
import { BSC_BNB, BSC_USDT, DEFAULT_POLICY } from "./policy.js";
import { runMcp } from "./mcp.js";

const DEMO_RECIPIENT = "0x1111111111111111111111111111111111111111"; // placeholder; dry quote moves nothing

async function demo() {
  const agent = new IntentAgent();
  const assets = await listAssets();
  const bnb = assets.find((a) => a.assetId === BSC_BNB);
  console.log(`1Click assets: ${assets.length} live | BNB $${bnb?.price} @ ${bnb?.priceUpdatedAt}`);
  const draft = { goal: "agent treasury rebalance: BNB -> USDT, hide strategy", originAsset: BSC_BNB,
    destinationAsset: BSC_USDT, amount: "3000000000000000000", recipient: DEMO_RECIPIENT,
    refundTo: DEMO_RECIPIENT, slippageBps: 100, deadlineMinutes: 60,
    confidentiality: "basic" as const, maxSpendUsd: 5000, memo: "private: payroll runway" };
  const r = await agent.evaluate(draft);
  console.log("policy:", r.verdict.decision, "-", r.verdict.reasons.join("; "));
  console.log("commitment:", r.commitment);
  if (r.confidentialProbe) console.log("confidential probe:", r.confidentialProbe);
  if (r.quote) console.log(`dry quote: 3 BNB -> ${r.quote.amountOutFormatted} USDT (loss ${r.quote.lossBps}bps, ETA ${r.quote.timeEstimateSec}s, signed=${r.quote.signaturePresent}, ${r.quote.timestamp})`);
  console.log("disclosed fields:", Object.keys(r.disclosure?.revealed ?? {}).join(", "), "(goal/amount/recipient stay hidden)");
  console.log("replay guard: first fill", agent.markFilled(r.commitment), "| second fill", agent.markFilled(r.commitment));
  mkdirSync("evidence", { recursive: true });
  writeFileSync("evidence/demo-run.json", JSON.stringify({ ranAt: new Date().toISOString(), source: "https://1click.chaindefuser.com", assets: assets.length, bnbPrice: bnb?.price, result: r, audit: agent.audit }, null, 2));
  console.log("evidence -> evidence/demo-run.json");
}

const cmd = process.argv[2] ?? "demo";
if (cmd === "demo") await demo();
else if (cmd === "assets") console.log(JSON.stringify((await listAssets()).filter((a) => a.blockchain === "bsc"), null, 2));
else if (cmd === "policy") console.log(JSON.stringify(DEFAULT_POLICY, null, 2));
else if (cmd === "mcp") await runMcp();
else { console.error("usage: intentshroud demo|assets|policy|mcp"); process.exit(1); }
