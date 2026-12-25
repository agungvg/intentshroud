# POC Report — IntentShroud (NEAR Intents track)

Date: 2026-12-25 · Builder: Agung Permana (Lyso) · Status: local build, not registered/submitted/pushed/deployed

## 1. Track requirements (verified 2026-12-25)
- BNB Chain Privacy Hackathon, NEAR Intents "Confidential Intents" $10,000: build with confidential
  intents; proposed categories AI agents, DeFi, payments. (BNB Chain blog 2026-12-15; HackQuest page)
- Submit by 15 Jan 2027 23:59 UTC (= 16 Jan 06:59 WIB): codebase link, app website, X post, video pitch.
- Each track judged on its own criteria; full NEAR-specific rubric is on the HackQuest track page
  (not fully visible in public search extracts — re-check signed-in before submit).

## 2. Criteria coverage (judge standard → evidence)
| Criterion | Evidence in repo |
|---|---|
| Uses confidential intents genuinely | `confidentiality` field end-to-end; live 401 probe for keyless `basic`; JWT path via `NEAR_INTENTS_JWT` (`src/oneclick.ts`) |
| AI-agent category fit | MCP stdio server, 3 tools, smoke-tested (`src/mcp.ts`) |
| BNB Chain integration | Live BSC assets from `GET /v0/tokens`; BSC BNB→USDT signed dry quote (`evidence/demo-run.json`) |
| Privacy design | Salted commitment + selective disclosure + nullifier; honest non-ZK scope (`src/commitment.ts`) |
| Safety / readiness | Policy guardrails pre-network, kill switch, caps, allowlists; dry-only construction; 6 vitest suites |
| UX / presentation | Mobile-first web demo, live prices, screenshots desktop+mobile (`assets/`) |
| Docs / professionalism | README mermaid + evidence, PITCH + deck outline, DEMO-SCRIPT, SECURITY, CI workflow |

## 3. Live evidence (real, timestamped)
- `GET https://1click.chaindefuser.com/v0/tokens` → 200, 235 assets; BSC BNB $462.91 @2026-12-25T01:30:05Z,
  BSC USDT/USDC listed with contract addresses.
- `POST /v0/quote` dry, 3 BNB→BSC USDT → 201, signed (`ed25519:`), 1,385.55 USDT @01:32:19Z;
  demo rerun 1,386.36 USDT, loss 24bps, ETA 38s @01:34:09Z. No deposit address requested (`dry:true`), no funds moved.
- Same quote with `confidentiality:"basic"` keyless → 401 "User authentication is required for
  confidential intent quotes" @01:32:22Z. This is the partner-JWT gate, surfaced honestly in product + UI.
- Tests: vitest 6/6, `tsc --noEmit` strict clean, MCP initialize/tools-list/policy smoke OK.

## 4. Threat model
- Strategy leakage (goal/size/recipient) → commitment hides fields from audit observers; shielded
  settlement via intents.far once JWT-gated quotes are enabled. Solver still sees quote parameters —
  stated, not hidden.
- Rogue/compromised agent → caps, allowlists, slippage/deadline bounds, kill switch, block = no network call.
- Replay → nullifier ledger, second fill rejected (demo-verified).
- Fake-quote / MITM → HTTPS to official 1Click host only; signature presence checked; full ed25519
  verification roadmap. No keys in repo; JWT env-only, never logged.

## 5. Comparison
Public DEX aggregators: transparent mempool, strategy visible, MEV-exposed. Generic intent demos:
mock quotes. IntentShroud: real solver pricing + real confidentiality gate + agent guardrails +
disclosure layer. Competitor entries spotted 2026-12-25 (mock settlement / policy cockpit) — our
edge is live signed quotes + MCP + honest 401 handling in one small auditable codebase.

## 6. Roadmap
Partner JWT → basic/advanced confidential quote demo; ed25519 quote verification; user-signed
execution flow; multi-asset/batch intents (payroll); persistent daily-cap ledger; agent-framework templates.

## 7. Gaps before submit (need Lyso tap)
1. Partner JWT application (partners.near-intents.org) for confidential quote evidence.
2. Push public repo, deploy web demo, record video per DEMO-SCRIPT, X post.
3. Re-check NEAR track rubric signed-in on HackQuest; confirm multi-track submission handling.

## 8. Completion pass (2026-12-25 ~09:00 WIB, Lyso confirmed)
- Fresh live dry quote 01:54:33Z: 235 assets, BNB $464.55, 3 BNB -> 1,389.19 USDT, 36bps, ETA 38s,
  signed; confidential basic keyless -> 401 again. Evidence updated (prior receipt kept as
  evidence/demo-run-2026-12-25-0134Z.json).
- Demo video docs/demo.mp4 (2:15, 1920x1080, English TTS, burned captions, real screenshot/receipt).
- SUBMISSION-DRAFT.md (4 link placeholders + description + X post/thread) and
  JWT-APPLICATION-DRAFT.md ready. Nothing pushed/deployed/posted/submitted.
- README polished: current screenshots (desktop+mobile, live quote), criteria table, threat model,
  honest gaps. Tests 6/6, tsc strict clean, secret-grep clean, MCP smoke OK.
- Remaining gates (Lyso taps): JWT application submit, repo push, web deploy, video upload, X post,
  HackQuest rubric re-check, final submit before 15 Jan 2027 23:59 UTC.
