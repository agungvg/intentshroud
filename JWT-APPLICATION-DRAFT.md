# NEAR Intents partner JWT application — DRAFT (do not submit without Lyso)

Status: DRAFT ONLY, prepared 2026-12-25. Nothing submitted under Lyso's name.
Target: partners.near-intents.org (partner program / API key application — confirm exact form
fields on the live page before submitting; map the blocks below to whatever fields appear).

## Fields (fill/confirm the bracketed ones at submit time)

| Field | Value |
|---|---|
| Name | Agung Permana |
| Email | [Lyso: use the email you want the JWT issued to] |
| Project / company | IntentShroud (BNB Chain Privacy Hackathon — NEAR Intents track) |
| Website | [TODO after deploy: demo URL] |
| Codebase | [TODO after push: GitHub repo URL] |
| X / social | [Lyso X handle] |
| Use case category | AI agents / DeFi treasury automation |
| Chains / assets | BNB Chain (BSC): BNB, USDT, USDC via 1Click |
| Expected volume | Hackathon demo + early users: low (tens of quotes/day initially, dry quotes first) |
| Confidentiality level requested | basic (advanced if available) |

## Application text (paste-ready)

Subject: Partner JWT request — IntentShroud, confidential intents for AI agents on BNB Chain
(BNB Chain Privacy Hackathon, NEAR Intents track)

Hello NEAR Intents team,

I'm Agung Permana, building IntentShroud for the BNB Chain Privacy Hackathon (NEAR Intents
"Confidential Intents" track, submission deadline 15 Jan 2027).

IntentShroud is a confidential-intent layer for AI agents on BNB Chain. An agent declares the
outcome it wants (e.g. rebalance BNB into USDT); policy guardrails (allowlists, spend caps,
slippage/deadline bounds, kill switch) approve it before any network call; the intent is committed
under a salted hash with selective disclosure; and pricing comes live from the 1Click solver
network. It ships as a CLI, a mobile web demo, and an MCP server (list_bsc_assets,
evaluate_intent, policy) so agent frameworks can call it directly.

Current integration status (verified live, 2026-12-25):
- GET /v0/tokens keyless: 235 assets; BSC BNB/USDT/USDC discovered live.
- POST /v0/quote dry, public: signed quote, 3 BNB → 1,389.19 USDT (36 bps, 38s ETA).
- POST /v0/quote with confidentiality "basic", keyless: HTTP 401 "User authentication is required
  for confidential intent quotes" — which is why I'm applying.

The client already sends the confidentiality field end-to-end and reads the partner JWT from an
environment variable (sent as X-API-Key, never logged or committed). With a JWT I can demo
basic/advanced confidential quotes end-to-end before judging, which is the core of the track.
The demo is dry-quote only by construction (dry:true hard-coded, no keys, no signing, cannot move
funds); any future execution flow would require the user's own signature and would be reviewed
with your team first.

Request: a partner JWT/API key with confidential-quote access (basic, and advanced if available)
for hackathon demo and early-user use. Expected initial volume is low (tens of quotes/day).
Happy to share the repo, demo video, and receipts, and to follow any partner program requirements
(app fee / referral configuration, branding, reporting).

Thank you,
Agung Permana
[email] · [X handle] · [repo URL] · [demo URL]

## Short-form variant (if the form has a small "describe your project" box)

IntentShroud: confidential-intent layer for AI agents on BNB Chain (BNB Chain Privacy Hackathon,
NEAR Intents track). Guardrails → salted commitment + selective disclosure → live 1Click solver
pricing; MCP server + web demo + CLI. Keyless integration verified live 2026-12-25 (235 assets,
signed dry quote; basic confidentiality returns HTTP 401). Requesting partner JWT to demo
basic/advanced confidential quotes before judging (deadline 15 Jan 2027). Dry-quote only by
construction; no keys/signing/fund movement. Low initial volume.

## Handling rules once issued
- Store only in env `NEAR_INTENTS_JWT` (or Secure Vault); never commit, log, screenshot, or paste in chat.
- Re-run `npm run demo` with the JWT set; save the confidential-quote receipt to evidence/ and
  update README/video only with real output.
- If rejected/no reply by judging: submission stands on the honest 401 + labelled public dry quote.
