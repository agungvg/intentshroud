import { describe, it, expect } from "vitest";
import { checkPolicy, DEFAULT_POLICY, BSC_BNB, BSC_USDT } from "../src/policy.js";
import { commitIntent, disclose, verifyDisclosure, NullifierLedger } from "../src/commitment.js";
import { buildQuoteRequest } from "../src/oneclick.js";
import type { IntentDraft, Asset } from "../src/types.js";

const assets: Asset[] = [
  { assetId: BSC_BNB, decimals: 18, blockchain: "bsc", symbol: "BNB", price: 462.91 },
  { assetId: BSC_USDT, decimals: 18, blockchain: "bsc", symbol: "USDT", price: 1 },
];
const draft: IntentDraft = { goal: "rebalance", originAsset: BSC_BNB, destinationAsset: BSC_USDT,
  amount: "3000000000000000000", recipient: "0x1111111111111111111111111111111111111111",
  refundTo: "0x1111111111111111111111111111111111111111", slippageBps: 100, deadlineMinutes: 60,
  confidentiality: "basic", maxSpendUsd: 5000 };

describe("policy guardrails", () => {
  it("allows a sane confidential intent", () => {
    const v = checkPolicy(draft, DEFAULT_POLICY, assets);
    expect(v.decision).toBe("allow"); expect(v.estimatedUsd).toBeCloseTo(1388.73, 1);
  });
  it("blocks over-budget, kill switch, bad recipient, excess slippage, non-allowlisted asset", () => {
    expect(checkPolicy({ ...draft, maxSpendUsd: 100 }, DEFAULT_POLICY, assets).decision).toBe("block");
    expect(checkPolicy(draft, { ...DEFAULT_POLICY, killSwitch: true }, assets).decision).toBe("block");
    expect(checkPolicy({ ...draft, recipient: "nope" }, DEFAULT_POLICY, assets).decision).toBe("block");
    expect(checkPolicy({ ...draft, slippageBps: 500 }, DEFAULT_POLICY, assets).decision).toBe("block");
    expect(checkPolicy({ ...draft, originAsset: "nep141:evil.near" }, DEFAULT_POLICY, assets).decision).toBe("block");
    expect(checkPolicy(draft, DEFAULT_POLICY, assets, 9500).decision).toBe("block"); // daily cap
  });
  it("warns on public confidentiality and sub-minimum size", () => {
    expect(checkPolicy({ ...draft, confidentiality: "public" }, DEFAULT_POLICY, assets).decision).toBe("warn");
    expect(checkPolicy({ ...draft, amount: "100000000000000000" }, DEFAULT_POLICY, assets).decision).toBe("warn");
  });
});

describe("commitment + selective disclosure", () => {
  it("hides fields, reveals only chosen, verifies, detects tamper", () => {
    const c = commitIntent(draft);
    const d = disclose(draft, c, ["originAsset", "confidentiality"]);
    expect(Object.keys(d.revealed)).toEqual(["originAsset", "confidentiality"]);
    expect(JSON.stringify(d)).not.toContain("rebalance");
    expect(verifyDisclosure(d)).toBe(true);
    expect(verifyDisclosure({ ...d, revealed: { ...d.revealed, confidentiality: "public" } })).toBe(false);
  });
  it("nullifier rejects replay", () => {
    const l = new NullifierLedger(); const c = commitIntent(draft);
    expect(l.claim(c.commitment)).toBe(true); expect(l.claim(c.commitment)).toBe(false);
  });
});

describe("1Click request builder", () => {
  it("is dry-only and carries confidentiality", () => {
    const r = buildQuoteRequest(draft);
    expect(r.dry).toBe(true); expect(r.confidentiality).toBe("basic");
    expect(buildQuoteRequest({ ...draft, confidentiality: "public" })).not.toHaveProperty("confidentiality");
  });
});
