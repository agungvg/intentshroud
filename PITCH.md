# Pitch — IntentShroud

**Problem.** AI agents managing treasury on BNB Chain leak strategy with every public swap: size,
timing, destination, intent. Competitors and MEV bots read the agent like an open book, and a
compromised agent with an open wallet is a drain waiting to happen.

**Product.** A confidential-intent layer for agents: declare the outcome, guardrails approve it,
the intent is committed privately, NEAR Intents solvers price it, settlement shields on
`intents.far`. The agent never holds an unrestricted hot wallet and never broadcasts its plan.

**Why NEAR Intents.** Confidential Intents is the only live shielded solver network with BNB Chain
assets already listed (235 assets on 1Click, BSC BNB/USDT/USDC verified 2026-12-25). We build the
agent-side policy + disclosure layer it lacks.

**GTM.** MCP-first distribution to agent frameworks; per-quote referral/app-fee via 1Click partner
program; treasury-agent templates for DAOs and payroll. Wedge: BNB Chain agent builders in this
hackathon cohort.

**Ask.** Partner JWT access to demo basic/advanced confidential quotes end-to-end before judging ends.

## Deck outline (7 slides)
1. Agents leak strategy — public swap screenshot vs committed intent
2. IntentShroud flow (policy → commitment → solver quote → shielded settle)
3. Live evidence: 235 assets, signed dry quote, 401 honesty
4. Guardrails table (caps, allowlists, kill switch, nullifier)
5. Selective disclosure demo (hidden vs revealed fields)
6. GTM + partner fee model
7. Roadmap: JWT confidential quotes, signature verification, execution with user signature, multi-asset intents
