# IntentShroud — Confidential Intent Agent for BNB Chain

**BNB Chain Privacy Hackathon · NEAR Intents track ("Confidential Intents", $10,000) · deadline 15 Jan 2027 23:59 UTC**

An AI agent states *what it wants* — e.g. "rebalance 3 BNB into USDT for payroll runway" — without
broadcasting its strategy. IntentShroud runs **policy guardrails first**, commits the intent under a
**salted hash with selective disclosure**, then prices it against the **live NEAR Intents 1Click solver
network**. It is **dry-quote only by construction**: the client hard-codes `dry: true`, holds no keys,
signs nothing, and cannot move funds.

![Desktop demo — live dry quote with honest 401 confidential probe](assets/screenshot-desktop.png)

| Mobile | Demo video |
|---|---|
| ![Mobile demo](assets/screenshot-mobile.png) | [`docs/demo.mp4`](docs/demo.mp4) — 2–3 min, English narration, burned captions, real screens/receipts |

## One-command demo

```bash
npm install && npm run demo
```

Real output (fresh run 2026-12-25 08:54 WIB / 01:54 UTC, source `1click.chaindefuser.com`,
full receipt in [`evidence/demo-run.json`](evidence/demo-run.json)):

```
1Click assets: 235 live | BNB $464.55 @ 2026-12-25T01:53:31.064Z
policy: allow - all guardrails passed
commitment: 9bb7f322d52d7f001aa7725f2cc1f7170c36975cb184908e81cf1ce2cf27cddf
confidential probe: 401: confidential quotes require partner JWT (NEAR_INTENTS_JWT) — no quote fabricated
dry quote: 3 BNB -> 1389.191250572315741383 USDT (loss 36bps, ETA 38s, signed=true, 2026-12-25T01:54:33.438Z)
disclosed fields: originAsset, destinationAsset, confidentiality (goal/amount/recipient stay hidden)
replay guard: first fill true | second fill false
```

## Why this is confidential-intent native, not a wrapper

- **Confidentiality is a first-class field** (`public | basic | advanced`) carried through the intent,
  the commitment, and the 1Click request (`confidentiality` parameter, per NEAR Intents docs).
  Verified live twice on 2026-12-25: keyless `basic` quote → **HTTP 401 "User authentication is
  required for confidential intent quotes"**. With a partner JWT in `NEAR_INTENTS_JWT` the same code
  path requests the shielded quote; without one it surfaces the 401 and falls back to a *labelled*
  public dry quote. Never faked.
- **BNB Chain is real**: origin/destination are live 1Click BSC assets
  (`nep141:bnb.omdep.near`, BSC USDT/USDC), discovered from `GET /v0/tokens` (235 assets), not hard-coded prices.
- **Agent safety**: allowlisted assets/recipients, per-intent + daily USD caps, slippage cap, deadline
  bounds, kill switch — all evaluated *before* any network call; `block` means no request leaves the agent.
- **Selective disclosure**: goal/amount/recipient/memo stay inside the salted commitment; the audit
  trail reveals only chosen fields, verifiable by recomputing field hashes. Nullifier = one intent, one fill.
- **MCP server** (`npm run mcp`): `list_bsc_assets`, `evaluate_intent`, `policy` — any MCP agent can use it.

## Architecture

```mermaid
flowchart LR
  A[AI agent / MCP client] --> P{Policy guardrails}
  P -- block --> X[No network call]
  P -- allow/warn --> C[Salted commitment + selective disclosure]
  C --> Q[NEAR Intents 1Click dry quote]
  Q -- basic/advanced + JWT --> F[intents.far shielded settlement]
  Q -- keyless --> E[HTTP 401 surfaced honestly]
  C --> L[Public audit trail: hash + disclosed fields only]
```

## Criteria coverage

| Criterion | Evidence in this repo |
|---|---|
| Uses confidential intents genuinely | `confidentiality` end-to-end; live 401 probe keyless; JWT path via `NEAR_INTENTS_JWT` (`src/oneclick.ts`) |
| AI-agent category fit | MCP stdio server, 3 tools, smoke-tested (`src/mcp.ts`) |
| BNB Chain integration | Live BSC assets from `GET /v0/tokens`; signed BSC BNB→USDT dry quote (`evidence/demo-run.json`) |
| Privacy design | Salted commitment + selective disclosure + nullifier; honest non-ZK scope (`src/commitment.ts`) |
| Safety / readiness | Guardrails pre-network, kill switch, caps, allowlists; dry-only construction; 6 vitest tests |
| UX / presentation | Mobile-first web demo with live prices; desktop + mobile screenshots; captioned demo video |
| Docs / professionalism | This README, `PITCH.md`, `DEMO-SCRIPT.md`, `POC-REPORT.md`, `SECURITY.md`, CI workflow |

## Threat model

- **Strategy leakage** (goal/size/recipient/timing) → commitment hides fields from audit observers;
  shielded settlement via `intents.far` once JWT-gated quotes are enabled. The solver still sees quote
  parameters — stated, not hidden.
- **Rogue/compromised agent** → caps, allowlists, slippage/deadline bounds, kill switch; `block` = no
  network call, and there is no execution path or key material to abuse.
- **Replay** → nullifier ledger; second fill of the same commitment is rejected (demo-verified).
- **Fake quote / MITM** → HTTPS to the official 1Click host only; `ed25519:` signature presence
  checked; full signature verification is roadmap (see gaps). JWT is env-only, never logged/committed.

## Honest gaps / limits

- **No partner JWT yet** — `basic`/`advanced` confidential quotes return HTTP 401 keyless (verified
  live). Application draft is ready (`JWT-APPLICATION-DRAFT.md`); until approved, only the labelled
  public dry quote is live evidence. We do not claim a shielded quote we cannot show.
- Commitment ≠ ZK proof; it hides fields from audit-trail observers, not from the solver. Shielded
  settlement is NEAR Confidential Intents' layer (`intents.far`, private relay, IMT balances).
- No execution path ships here — by design. Production execution needs a partner JWT, a funded
  deposit, and the user's own signature; that is a deliberate, reviewed step, not a demo button.
- Quote signature presence is checked (`ed25519:` prefix); full verification against the 1Click
  public key is roadmap.
- Daily-cap ledger and nullifier set are in-memory in this build; persistence is roadmap.
- Documented ~$1,000 BNB Chain 1Click minimum is enforced as a policy warning.

## Develop

```bash
npm test          # vitest, policy/commitment/request-builder (6 tests)
npm run typecheck # tsc strict
npm run demo:web  # http://127.0.0.1:4174 (mobile-first, live prices)
npm run mcp       # MCP stdio server for agent clients
```

MIT © Agung Permana (Lyso)
