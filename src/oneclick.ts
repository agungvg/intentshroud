import type { Asset, IntentDraft, QuoteSummary } from "./types.js";

export const ONECLICK_BASE = "https://1click.chaindefuser.com";
const UA = "Mozilla/5.0 IntentShroud/0.1 (+hackathon; dry-quote-only)";

export class OneClickError extends Error {
  constructor(public status: number, public body: string) { super(`1Click HTTP ${status}: ${body.slice(0, 300)}`); }
}

async function req(path: string, init: RequestInit = {}, jwt?: string): Promise<unknown> {
  const headers: Record<string, string> = { "User-Agent": UA, Accept: "application/json", ...(init.headers as Record<string,string> ?? {}) };
  if (jwt) headers["X-API-Key"] = jwt; // partner JWT; never logged
  const res = await fetch(`${ONECLICK_BASE}${path}`, { ...init, headers, signal: AbortSignal.timeout(60_000) });
  const text = await res.text();
  if (!res.ok) throw new OneClickError(res.status, text);
  return JSON.parse(text);
}

export async function listAssets(): Promise<Asset[]> {
  return (await req("/v0/tokens")) as Asset[];
}

export function buildQuoteRequest(draft: IntentDraft, now = new Date()) {
  return {
    dry: true as const, // hard-coded: this client cannot request a live deposit address
    swapType: "EXACT_INPUT",
    slippageTolerance: draft.slippageBps,
    originAsset: draft.originAsset, depositType: "ORIGIN_CHAIN",
    destinationAsset: draft.destinationAsset, amount: draft.amount,
    refundTo: draft.refundTo, refundType: "ORIGIN_CHAIN",
    recipient: draft.recipient, recipientType: "DESTINATION_CHAIN",
    deadline: new Date(now.getTime() + draft.deadlineMinutes * 60_000).toISOString(),
    ...(draft.confidentiality !== "public" ? { confidentiality: draft.confidentiality } : {}),
  };
}

/**
 * Dry quote only. Confidentiality basic/advanced requires a partner JWT
 * (verified live 2026-12-25: keyless basic -> HTTP 401
 * "User authentication is required for confidential intent quotes").
 * Without a JWT we surface that 401 honestly instead of faking a quote.
 */
export async function dryQuote(draft: IntentDraft, jwt = process.env.NEAR_INTENTS_JWT): Promise<QuoteSummary> {
  const body = buildQuoteRequest(draft);
  const data = (await req("/v0/quote", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }, jwt)) as any;
  const q = data.quote;
  const inUsd = Number(q.amountInUsd), outUsd = Number(q.amountOutUsd);
  return {
    amountIn: q.amountIn, amountOut: q.amountOut, amountOutFormatted: q.amountOutFormatted,
    amountInUsd: inUsd, amountOutUsd: outUsd, minAmountOut: q.minAmountOut,
    timeEstimateSec: q.timeEstimate,
    lossBps: inUsd > 0 ? Math.round(((inUsd - outUsd) / inUsd) * 10_000) : 0,
    signaturePresent: typeof data.signature === "string" && data.signature.startsWith("ed25519:"),
    timestamp: data.timestamp, correlationId: data.correlationId ?? null,
    confidentialityEcho: data.quoteRequest?.confidentiality ?? null, dry: true,
  };
}
