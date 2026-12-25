import { checkPolicy, DEFAULT_POLICY } from "./policy.js";
import { commitIntent, disclose, NullifierLedger, type IntentField } from "./commitment.js";
import { listAssets, dryQuote, OneClickError } from "./oneclick.js";
import type { IntentDraft, Policy } from "./types.js";

export interface AuditEntry { at: string; event: string; commitment: string; detail: string }

/** The agent: policy first, commitment second, quote last. Never executes. */
export class IntentAgent {
  audit: AuditEntry[] = [];
  private nullifiers = new NullifierLedger();
  constructor(private policy: Policy = DEFAULT_POLICY) {}

  async evaluate(draft: IntentDraft) {
    const assets = await listAssets();
    const verdict = checkPolicy(draft, this.policy, assets);
    const c = commitIntent(draft);
    this.audit.push({ at: new Date().toISOString(), event: "intent_evaluated", commitment: c.commitment, detail: verdict.decision });
    if (verdict.decision === "block") return { verdict, commitment: c.commitment, quote: null, confidentialProbe: null };
    let quote = null, confidentialProbe: string | null = null;
    try {
      quote = await dryQuote(draft);
      this.audit.push({ at: new Date().toISOString(), event: "dry_quote", commitment: c.commitment, detail: `out=${quote.amountOutFormatted} lossBps=${quote.lossBps}` });
    } catch (e) {
      if (e instanceof OneClickError && e.status === 401) {
        confidentialProbe = "401: confidential quotes require partner JWT (NEAR_INTENTS_JWT) — no quote fabricated";
        this.audit.push({ at: new Date().toISOString(), event: "confidential_auth_required", commitment: c.commitment, detail: confidentialProbe });
        // Fall back to a public dry quote, clearly labelled, so the agent still prices the intent.
        quote = await dryQuote({ ...draft, confidentiality: "public" });
      } else throw e;
    }
    return { verdict, commitment: c.commitment, quote, confidentialProbe,
             disclosure: disclose(draft, c, ["originAsset", "destinationAsset", "confidentiality"] as IntentField[]) };
  }

  /** Mark an intent filled exactly once (replay protection for the audit trail). */
  markFilled(commitment: string): boolean { return this.nullifiers.claim(commitment); }
}
