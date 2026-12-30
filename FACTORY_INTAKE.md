# SSC Topology Discovery Engine — Factory Build Input

**Packet ID:** SSC-TOPOLOGY-DISCOVERY-FACTORY-INPUT-2026-12-30  
**Build:** `SSC-TOPOLOGY-DISCOVERY-2026-12-30-LOCAL-001`  
**State:** LOCAL BUILD COMPLETE / FACTORY DISPATCH PENDING  
**Target:** canonical SSC Main Factory; do not create a competing product/repository

## Build objective

Produce a deterministic, searchable, provenance-backed topology discovery surface from the supplied substrate catalogue. Keep declared topology separate from authenticated runtime execution observations.

## Inputs

- `catalog/catalog.json` — substrate inventory and relationships.
- `engine/topology-discovery.js` — schema projection, evidence status normalization, deterministic ordering and redaction of secret-named fields.
- `engine/substrate-map-core.js` — graph and navigation primitives.
- `engine/substrate-map-ui.js`, `engine/index.html` — local presentation prototype and sample host.
- `spec/SUBSTRATE_MINIMAP_CHAT_EMBED_SPEC.md` and `spec/FACTORY_BUILD_HANDOFF.md` — architecture, integration and governance constraints.
- `tests/` — deterministic core and discovery tests.

## Outputs

- `dist/topology.snapshot.json` — validated `ssc.substrate-map.v1` static projection.
- `dist/BUILD_REPORT.json` — build identity, counts, validation and limitations.
- Stable node/edge IDs, evidence summaries, source authority pointers and timestamps where available.
- Worker/agent/runner state is `VERIFIED_LIVE` only when run/lease and heartbeat/trace/receipt evidence is present. Mere config/deployment labels remain source-only or partial.
- Edges without traffic evidence remain `DECLARED_ONLY`.

## Verification

Run from this directory:

```bash
node --test tests/*.test.cjs
node --check engine/topology-discovery.js
node --check engine/substrate-map-core.js
node --check engine/substrate-map-ui.js
```

## Authority and safety

Read-only discovery/presentation only. No task creation, approvals, queue activation, worker dispatch, D1/KV/R2/Vector writes, secrets/permission changes, Worker deployment, publication, merge, DNS, spend or global-pause changes. D1 remains canonical task/approval/lease authority. Seed Brain remains separate; Vector remains semantic retrieval only; PCG and Revenue Foundry remain independent authorities.

## Canonical integration

Preserve `BaramBrand/Signal-sense-command` and its existing branch/PR history. PR #90 remains the intended map/UI integration base only after current diff and CI/Vercel failures are reviewed. Main Factory / genuine Build001 acceptance remains the P0 path; this local build does not create a second Build001 submission.

## Dispatch gate

Factory dispatch remains pending until current Main Factory intake is refreshed, a genuine included-free/no-card isolated runner is proven, and the coordinator demonstrates signed identity/lease, heartbeat, cancellation/checkpoint, durable `agent_runs` receipt, artifact URI/hash and independent QA. No metered/prepaid runner may be consumed without separate cost approval.

## Rollback

This build is additive and local. Remove the packet to roll back; no canonical source, production resource or data was modified.
