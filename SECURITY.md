# Security
- No private keys, seeds, or signing anywhere in this codebase. Dry quotes only (`dry:true` hard-coded).
- Partner JWT, if provided, is read from `NEAR_INTENTS_JWT` env, sent as `X-API-Key`, never logged or committed.
- Policy `block` verdicts make zero network calls. Kill switch via policy config.
- Report issues privately to the maintainer; do not open public issues with secrets.
