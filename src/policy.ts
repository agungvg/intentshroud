import type { IntentDraft, Policy, PolicyVerdict, Asset } from "./types.js";

export const BSC_BNB = "nep141:bnb.omdep.near";
export const BSC_USDT = "nep141:bnb-0x55d398326f99059ff775485246999027b3197955.omdep.near";
export const BSC_USDC = "nep141:bnb-0x8ac76a51cc950d9822d68b83fe1ad97b32cd580d.omdep.near";

export const DEFAULT_POLICY: Policy = {
  allowedOriginAssets: [BSC_BNB, BSC_USDT, BSC_USDC],
  allowedDestinationAssets: [BSC_BNB, BSC_USDT, BSC_USDC],
  maxSpendUsd: 5000, dailyCapUsd: 10000, maxSlippageBps: 100,
  maxDeadlineMinutes: 120, recipientAllowlist: [], killSwitch: false,
};

export function estimateUsd(draft: IntentDraft, assets: Asset[]): number | null {
  const a = assets.find((x) => x.assetId === draft.originAsset);
  if (!a || a.price == null) return null;
  return (Number(BigInt(draft.amount)) / 10 ** a.decimals) * a.price;
}

/** Guardrails run BEFORE any quote request leaves the agent. Block = no network call. */
export function checkPolicy(draft: IntentDraft, policy: Policy, assets: Asset[], spentTodayUsd = 0): PolicyVerdict {
  const reasons: string[] = []; let block = false; let warn = false;
  const usd = estimateUsd(draft, assets);
  if (policy.killSwitch) { block = true; reasons.push("kill switch is ON"); }
  if (!policy.allowedOriginAssets.includes(draft.originAsset)) { block = true; reasons.push(`origin asset not allowlisted: ${draft.originAsset}`); }
  if (!policy.allowedDestinationAssets.includes(draft.destinationAsset)) { block = true; reasons.push(`destination asset not allowlisted: ${draft.destinationAsset}`); }
  if (draft.originAsset === draft.destinationAsset) { block = true; reasons.push("origin and destination are identical"); }
  if (!/^0x[0-9a-fA-F]{40}$/.test(draft.recipient)) { block = true; reasons.push("recipient is not a valid EVM address"); }
  if (policy.recipientAllowlist.length && !policy.recipientAllowlist.map((s) => s.toLowerCase()).includes(draft.recipient.toLowerCase())) {
    block = true; reasons.push("recipient not in allowlist");
  }
  if (draft.slippageBps > policy.maxSlippageBps) { block = true; reasons.push(`slippage ${draft.slippageBps}bps exceeds cap ${policy.maxSlippageBps}bps`); }
  if (draft.deadlineMinutes <= 0 || draft.deadlineMinutes > policy.maxDeadlineMinutes) { block = true; reasons.push(`deadline ${draft.deadlineMinutes}m outside 1..${policy.maxDeadlineMinutes}m`); }
  if (usd == null) { warn = true; reasons.push("origin price unknown — USD caps cannot be verified"); }
  else {
    if (usd > policy.maxSpendUsd) { block = true; reasons.push(`estimated $${usd.toFixed(2)} exceeds per-intent cap $${policy.maxSpendUsd}`); }
    if (usd > draft.maxSpendUsd) { block = true; reasons.push(`estimated $${usd.toFixed(2)} exceeds intent budget $${draft.maxSpendUsd}`); }
    if (spentTodayUsd + usd > policy.dailyCapUsd) { block = true; reasons.push(`daily cap $${policy.dailyCapUsd} would be exceeded (spent $${spentTodayUsd.toFixed(2)})`); }
    if (usd < 1000) { warn = true; reasons.push("below the documented ~$1,000 BNB Chain 1Click minimum — solver may refuse"); }
  }
  if (draft.confidentiality === "public") { warn = true; reasons.push("confidentiality=public — use basic/advanced for shielded settlement (needs partner JWT)"); }
  if (!reasons.length) reasons.push("all guardrails passed");
  return { decision: block ? "block" : warn ? "warn" : "allow", reasons, estimatedUsd: usd };
}
