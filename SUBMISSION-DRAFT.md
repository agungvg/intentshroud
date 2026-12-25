# Submission draft — IntentShroud (BNB Chain Privacy Hackathon, NEAR Intents track)

Status: DRAFT — repo pushed + demo deployed 2026-12-25 (Lyso approved publish). NOT posted on X,
NOT submitted on HackQuest, video NOT uploaded, JWT application NOT submitted. Deadline 15 Jan 2027
23:59 UTC (16 Jan 2027 06:59 WIB).

## The 4 required links

| # | Field | Link |
|---|---|---|
| 1 | Codebase | https://github.com/agungvg/intentshroud (public, main) |
| 2 | App website | https://intentshroud.vercel.app (Vercel production, deployment dpl_B4XQVFqZhT7eQMwegMA3ztbwQJNj) |
| 3 | X post | `TODO: https://x.com/<handle>/status/<id>` (draft below, post on Lyso tap) |
| 4 | Video pitch | `TODO: <video URL>` (local file ready: `docs/demo.mp4`, 2:15, 1080p, captioned) |

## Project name
IntentShroud — Confidential Intent Agent for BNB Chain

## One-liner
An AI agent declares the outcome it wants on BNB Chain — guardrails approve it, the intent is
committed privately with selective disclosure, and NEAR Intents solvers price it live. Dry-quote
only by construction: no keys, no signing, cannot move funds.

## Short description (267/300 chars)

IntentShroud is a confidential-intent layer for AI agents on BNB Chain: guardrails first, salted commitment with selective disclosure, live NEAR Intents 1Click dry quotes. Confidential basic/advanced needs a partner JWT — keyless HTTP 401 shown honestly, never faked.

## Description (paste-ready, 285/300 words)

IntentShroud is a confidential-intent layer for AI agents on BNB Chain, built for the NEAR Intents
"Confidential Intents" track.

Problem: an agent managing treasury with public swaps leaks size, timing, destination and intent to
competitors and MEV bots; a compromised agent with an open wallet is a drain risk.

How it works:
1. Policy guardrails run before any network call: asset/recipient allowlists, per-intent and daily
   USD caps, slippage cap, deadline bounds, kill switch. A block verdict means zero requests leave
   the agent.
2. The intent (goal, amount, recipient, memo) is committed under a salted hash. The public audit
   trail reveals only chosen fields (origin/destination asset, confidentiality level), verifiable by
   recomputing field hashes. A nullifier enforces one intent, one fill — replay is rejected.
3. Pricing is live from the NEAR Intents 1Click solver network: BSC BNB/USDT/USDC discovered from
   GET /v0/tokens (235 assets), signed dry quotes for BNB→USDT. Confidentiality
   (public | basic | advanced) is carried end-to-end into the 1Click request.

Honest status: confidential (basic/advanced) quotes require a NEAR Intents partner JWT. Keyless,
the API returns HTTP 401 "User authentication is required for confidential intent quotes" — verified
live on 2026-12-25, surfaced in the product, never faked. The labelled public dry quote is real and
signed (3 BNB → 1,389.19 USDT, 36 bps, 38s ETA, 2026-12-25T01:54:33Z; receipt in
evidence/demo-run.json). With a partner JWT the same code path requests shielded quotes settling on
intents.far. Execution is out of scope: dry:true is hard-coded, there is no key material, and
production execution would require the user's own signature.

Agent-native: MCP server (list_bsc_assets, evaluate_intent, policy), mobile web demo, CLI demo,
6 vitest tests, strict TypeScript, CI.

Roadmap: partner JWT confidential demo; ed25519 verification; user-signed execution;
multi-asset/batch intents; persistent daily-cap ledger.

## Track / category
NEAR Intents — Confidential Intents · Category: AI agents (also DeFi/payments-adjacent)

## Tech stack
TypeScript (strict), Node ≥20, NEAR Intents 1Click API, MCP stdio, vitest, vanilla web demo

## X post draft (single post, 221/280 chars; 278 with 3 URLs at X's 23-char weighting — attach demo.mp4 or screenshots)

```
IntentShroud for BNB Chain AI agents: guardrails → salted commitment → NEAR Intents 1Click dry quote (235 assets). Confidential quotes need partner JWT — keyless 401 honest. No keys/signing. Code https://github.com/agungvg/intentshroud Demo https://intentshroud.vercel.app Video TODO
```

## X thread draft (optional, 4 posts)

1/ AI agents managing treasury on BNB Chain are an open book: every public swap reveals size,
timing, destination and intent. We built IntentShroud for the BNB Chain Privacy Hackathon
(NEAR Intents track) so an agent can state what it wants without broadcasting its plan. 🧵

2/ Flow: policy guardrails first (allowlists, caps, slippage/deadline bounds, kill switch — block
means zero network calls) → salted commitment with selective disclosure (goal/amount/recipient stay
hidden, nullifier stops replay) → live pricing from NEAR Intents 1Click solvers.

3/ Real evidence, 2026-12-25: 235 live 1Click assets, signed dry quote 3 BNB → 1,389.19 USDT
(36 bps, 38s ETA). Confidential basic/advanced quotes need a partner JWT — keyless returns HTTP 401,
and we show that honestly instead of faking a shielded quote.

4/ Agent-native via MCP (list_bsc_assets, evaluate_intent, policy), mobile web demo, dry-quote only
by construction — no keys, no signing, cannot move funds. Code https://github.com/agungvg/intentshroud · Demo https://intentshroud.vercel.app · Video TODO

## Pre-submit checklist (Lyso taps)
- [ ] Re-check NEAR track rubric signed-in on HackQuest; confirm multi-track handling
- [x] Push public repo https://github.com/agungvg/intentshroud (secret-grep clean 2026-12-25, 31 files)
- [x] Deploy web/ demo https://intentshroud.vercel.app (READY, HTTP 200, mobile screenshot viewed 2026-12-25)
- [ ] Upload docs/demo.mp4 (or attach to X post) and paste URL above
- [ ] Post X draft; paste status URL above
- [ ] Submit JWT application (JWT-APPLICATION-DRAFT.md) — earlier is better for judging window
- [ ] Final: fill 4 links, submit before 15 Jan 2027 23:59 UTC
