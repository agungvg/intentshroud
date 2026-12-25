import { createInterface } from "node:readline";
import { IntentAgent } from "./agent.js";
import { listAssets } from "./oneclick.js";
import { DEFAULT_POLICY, BSC_BNB, BSC_USDT } from "./policy.js";

/** Minimal MCP stdio server (JSON-RPC 2.0): tools/list + tools/call. */
const TOOLS = [
  { name: "list_bsc_assets", description: "List live NEAR Intents 1Click assets on BNB Chain (keyless GET /v0/tokens)", inputSchema: { type: "object", properties: {} } },
  { name: "evaluate_intent", description: "Policy-check + commit + dry-quote a confidential intent. Never executes or moves funds.", inputSchema: { type: "object", properties: {
      amountBnb: { type: "number" }, recipient: { type: "string" }, confidentiality: { type: "string", enum: ["public","basic","advanced"] },
      maxSpendUsd: { type: "number" }, slippageBps: { type: "number" } }, required: ["amountBnb","recipient"] } },
  { name: "policy", description: "Show the agent guardrail policy", inputSchema: { type: "object", properties: {} } },
];

export async function runMcp(): Promise<void> {
  const agent = new IntentAgent();
  const rl = createInterface({ input: process.stdin });
  for await (const line of rl) {
    if (!line.trim()) continue;
    const msg = JSON.parse(line);
    const reply = (result: unknown) => process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: msg.id, result }) + "\n");
    try {
      if (msg.method === "initialize") reply({ protocolVersion: "2024-11-05", capabilities: { tools: {} }, serverInfo: { name: "intentshroud", version: "0.1.0" } });
      else if (msg.method === "tools/list") reply({ tools: TOOLS });
      else if (msg.method === "tools/call") {
        const { name, arguments: a = {} } = msg.params;
        let out: unknown;
        if (name === "list_bsc_assets") out = (await listAssets()).filter((x) => x.blockchain === "bsc");
        else if (name === "policy") out = DEFAULT_POLICY;
        else if (name === "evaluate_intent") out = await agent.evaluate({
          goal: "rebalance BNB to stable", originAsset: BSC_BNB, destinationAsset: BSC_USDT,
          amount: String(BigInt(Math.round((a.amountBnb ?? 3) * 1e6)) * 10n ** 12n),
          recipient: a.recipient, refundTo: a.recipient, slippageBps: a.slippageBps ?? 100,
          deadlineMinutes: 60, confidentiality: a.confidentiality ?? "basic", maxSpendUsd: a.maxSpendUsd ?? 5000 });
        else throw new Error(`unknown tool ${name}`);
        reply({ content: [{ type: "text", text: JSON.stringify(out, null, 2) }] });
      } else if (msg.id != null) reply({});
    } catch (e) {
      process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: msg.id, error: { code: -32000, message: String(e) } }) + "\n");
    }
  }
}
