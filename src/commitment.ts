import { createHash, randomBytes } from "node:crypto";
import type { IntentDraft } from "./types.js";

/**
 * Salted SHA-256 commitment + selective disclosure.
 * Honest scope: this hides intent fields from observers of the agent's public
 * audit trail until disclosed. It is NOT a ZK proof and does not shield
 * on-chain settlement — that is NEAR Confidential Intents' job (intents.far).
 */
const FIELDS = ["goal","originAsset","destinationAsset","amount","recipient","refundTo","slippageBps","deadlineMinutes","confidentiality","maxSpendUsd","memo"] as const;
export type IntentField = (typeof FIELDS)[number];

export interface Commitment { commitment: string; salt: string; fieldHashes: Record<string, string>; createdAt: string }

function h(s: string): string { return createHash("sha256").update(s).digest("hex"); }

export function commitIntent(draft: IntentDraft, salt = randomBytes(16).toString("hex")): Commitment {
  const fieldHashes: Record<string, string> = {};
  for (const f of FIELDS) fieldHashes[f] = h(`${salt}:${f}:${JSON.stringify((draft as unknown as Record<string, unknown>)[f] ?? null)}`);
  const commitment = h(FIELDS.map((f) => fieldHashes[f]).join(":"));
  return { commitment, salt, fieldHashes, createdAt: new Date().toISOString() };
}

/** Reveal only chosen fields; verifier recomputes those field hashes. */
export function disclose(draft: IntentDraft, c: Commitment, fields: IntentField[]) {
  const revealed: Record<string, unknown> = {};
  for (const f of fields) revealed[f] = (draft as unknown as Record<string, unknown>)[f] ?? null;
  return { commitment: c.commitment, salt: c.salt, revealed, fieldHashes: Object.fromEntries(fields.map((f) => [f, c.fieldHashes[f]])) };
}

export function verifyDisclosure(d: ReturnType<typeof disclose>): boolean {
  return Object.entries(d.revealed).every(([f, v]) => h(`${d.salt}:${f}:${JSON.stringify(v)}`) === d.fieldHashes[f]);
}

/** Nullifier = one intent, one fill. Replay of the same commitment is rejected. */
export class NullifierLedger {
  private seen = new Set<string>();
  claim(commitment: string): boolean {
    const n = h(`nullifier:${commitment}`);
    if (this.seen.has(n)) return false;
    this.seen.add(n); return true;
  }
  get size(): number { return this.seen.size; }
}
