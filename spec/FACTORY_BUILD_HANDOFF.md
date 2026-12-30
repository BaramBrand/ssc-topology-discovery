# Factory Build Handoff — SSC Substrate Atlas & Search Library

**Status:** PREPARED / NOT DISPATCHED. This is a local static catalogue and minimap prototype; it was not built by a Factory worker and is not deployed. The agent-thread embed is a sample host, not the real SSC chat plane.

## Canonical base and reuse constraint
- Repository: `BaramBrand/Signal-sense-command`
- Existing PR: #90, `integration/seed-brain-hud-worker-fabric-2026-12-28`
- Observed HEAD: `197a78960c75ccf0647de11b1397b040c481404f`
- Base: `integration/ssc-release-consolidation-2026-12-08` at `e158914eb8f9219ec6370c806761bff38c8a77c9`
- Current PR #90 already contains `apps/web/src/worker-fabric.mjs`, `apps/web/src/worker-fabric.test.mjs`, `infra/cloudflare/workers/ssc-hud/worker.js`, `docs/architecture/SSC_HUD_PERSISTENT_AGENT_WORKSPACE_AND_SUBSTRATE_MAP_2026-12-29.md`, `docs/architecture/SSC_VERCEL_COMMAND_CENTER_HUD_FIRST_PUSH_HANDOFF_2026-12-29.md`, and related checkpoints.
- Do not create a second app or PR. Do not merge, deploy, connect R&D lanes or touch Main/Maintenance.

## New interaction requirement — RTS-style minimap and agent-thread PiP
The local prototype now implements the owner-requested StarCraft/Warcraft-style minimap pattern. Integrate into the existing SSC web chat surface only through PR #90 after reviewing the current 47-file diff and failed CI. Required behavior: (1) a compact full-topology overview inset with viewport rectangle; (2) clicking/dragging the minimap moves the main canvas camera; (3) main canvas drag pans; (4) wheel/plus-minus zoom; (5) click a node to reveal its evidence record; (6) attach the same map instance inside a real agent thread; (7) pop out as a draggable PiP overlay; (8) resize with all four corners while respecting viewport/minimum dimensions; (9) dock back without resetting selection/camera; (10) keyboard navigation and pointer-based touch drag; pinch zoom is not implemented yet. A local sample thread exists, but actual chat host lifecycle/event wiring remains NOT IMPLEMENTED.

Local test result: `node --test tests/substrate-map-core.test.cjs` PASS 11/11; `node --check substrate-map-core.js` PASS; `node --check substrate-map-ui.js` PASS. Inline catalog script syntax PASS. Browser visual smoke NOT VERIFIED: headless Chromium timed out and Playwright local navigation was blocked by the environment. Pinch zoom NOT IMPLEMENTED.

## Scope for existing PR #90
1. Preserve the current read-only worker-fabric screen and existing HUD. Add the catalog panel as a read-only client-side module that consumes a versioned static catalog JSON or authenticated, redacted GET API; never direct browser D1 access.
2. Add navigable tree/compass diagram with nodes for repos, projects, workers, D1, KV, R2, queues, Pages, Vercel, Neon, Upstash, Hugging Face, AgentGrid, Crosswalk, Ronda, FlutterGo, TinyFish, CI and workflow engines. Each edge must carry `relationship_kind`, `evidence_status`, `observed_at`, `source_ref`, `confidence`, and `direction`.
3. Add search facets: project, platform, resource type, status, authority, owner, environment, license, cost/quota evidence, updated date, repo/branch/PR, task/issue, file path, and dependency. Include stale items only as historical, never silently delete.
4. Support import of CSV/JSON/Markdown manifests without running arbitrary code; validate schemas, sizes, URLs, IDs, SHAs, licenses, secrets redaction and provenance. Treat every imported string as untrusted.
5. Keep D1 coordinator as task/approval/lease authority; HUD is read-only. Seed Brain is separate inference/blackboard subsystem; Upstash Vector is retrieval only. AgentGrid is artifact/evidence mirror. Crosswalk is communication only. CI/build results do not imply durable workers.
6. Use existing SSC Vercel web app project only after its `BUILD_FAILED Resource provisioning failed` issue is diagnosed and a verified no-cost build allowance is confirmed. Keep Cloudflare Pages resource-catalog separate until owner chooses canonical web hosting. Do not publish to Wix/WordPress/AgentBuild/Railway as a competing site.

## Allowed paths (subject to branch diff and existing PR ownership review)
- `apps/web/src/worker-fabric.mjs` and adjacent existing tests
- `apps/web/src/main.js`/existing styling only as required by current app structure
- `docs/architecture/` and `docs/checkpoints/` for evidence-backed records
- static catalog fixture under existing `apps/web/public/` only if the current app's architecture calls for it
- no new DB/schema/service/Worker/queue/agent/branch/PR.

## Prohibited
- No production D1 migration/write, task update, D1/R2/KV/Vector mutation, Queue activation, Worker deploy, secret/credential or permission change, Vercel deployment/promotion, domain/DNS change, public publishing, agent dispatch, paid/wallet credit use, merge, or unpause.
- No direct browser D1 access. No new task authority. No private data or personal/wellbeing records in public catalog. No model API call.

## Required tests and acceptance
- Static schema validation for every catalog entity, relationship and provenance record.
- Search test across repos, PRs, D1 task IDs, Worker names, dataset names, tool/platform names and historical blockers.
- Relationship integrity: every edge endpoint exists; cycles are permitted but typed; missing endpoint produces quarantined edge.
- Source/target status distinctions: `VERIFIED-LIVE`, `VERIFIED-SOURCE`, `VERIFIED-TEST`, `HISTORICAL`, `OWNER-REPORTED`, `PROPOSED`, `BLOCKED`, `INACCESSIBLE`, `NOT-CHECKED`.
- Secrets scanner and redaction tests; injection fixtures in names/descriptions/URLs.
- Accessibility: keyboard focus, text contrast, responsive mobile, no reliance on color alone.
- Deterministic local tests and build; independent reviewer must inspect diff and evidence.
- Verify no write/mutation buttons exist in the read-only catalogue.
- Rebuild Vercel only after exact account quota and free-tier cost are confirmed; report deployment separately from source/preview.

## Runner eligibility
Current CodeAgent Mobile sessions: 0. OpenHands tasks: 0. No online linked/BYOL coding agent or enrolled Linux host verified. TinyFish is metered ($10.216 balance but not authorized spending); ATL has $0.100323 included credit remaining (not authorized to consume); no free runner proof. Therefore dispatch is BLOCKED.

## Rollback
Revert only PR #90's additive catalog changes to the prior file hashes; keep the existing PR branch history and all current worker-fabric files. No schema/data rollback should be necessary because this feature remains read-only and static.


## Current repository/branch reconciliation addendum — 2026-12-30
- Owner has 16 accessible GitHub repositories. Their default recursive trees total 381 blob entries / 3,670,889 bytes; the full path-to-blob SHA manifest was enumerated live but is not fully persisted in this local package. See `REPOSITORY_AUDIT_REGISTER.csv` and `REPOSITORY_FILE_COVERAGE.csv`.
- Branch census: SSC monorepo 118, separate SSC-Factory-2026 81, PCG 8, Seed Stack 6. Head SHAs are only partially captured.
- PR #90 is OPEN/DRAFT/MERGEABLE at `197a78960c75ccf0647de11b1397b040c481404f`, based on integration `e158914...`; it is 101 commits ahead / 0 behind and changes 47 files. Latest CI failed (run 52483475248) and Vercel check failed. Preserve it as the only intended map/UI integration base; do not merge blindly.
- Canonical Main and integration are diverged: integration compares 1214 ahead / 1 behind with Main, merge base `f0bc115...`. Do not fast-forward or bulk merge.
- Current governing owner priority: Main Factory repair and genuine Build001 authenticated acceptance remain P0 until verified complete. PR #85 is unmerged; its inference-first sequencing remains a branch-local proposal and does not override the direct current owner instruction. Preserve its artifacts, but keep Main/Build001 P0. No production action.


## Current repository/branch reconciliation addendum — 2026-12-30
- Owner has 16 accessible GitHub repositories. Their default recursive trees total 381 blob entries / 3,670,889 bytes; the full path-to-blob SHA manifest was enumerated live but is not fully persisted in this local package. See `REPOSITORY_AUDIT_REGISTER.csv` and `REPOSITORY_FILE_COVERAGE.csv`.
- Branch census: SSC monorepo 118, separate SSC-Factory-2026 81, PCG 8, Seed Stack 6. Head SHAs are only partially captured.
- PR #90 is OPEN/DRAFT/MERGEABLE at `197a78960c75ccf0647de11b1397b040c481404f`, based on integration `e158914...`; it is 101 commits ahead / 0 behind and changes 47 files. Latest CI failed (run 52483475248) and Vercel check failed. Preserve it as the only intended map/UI integration base; do not merge blindly.
- Canonical Main and integration are diverged: integration compares 1214 ahead / 1 behind with Main, merge base `f0bc115...`. Do not fast-forward or bulk merge.


## Current repository/branch reconciliation addendum — 2026-12-30
- Owner has 16 accessible GitHub repositories. Their default recursive trees total 381 blob entries / 3,670,889 bytes; the full path-to-blob SHA manifest was enumerated live but is not fully persisted in this local package. See `REPOSITORY_AUDIT_REGISTER.csv` and `REPOSITORY_FILE_COVERAGE.csv`.
- Branch census: SSC monorepo 118, separate SSC-Factory-2026 81, PCG 8, Seed Stack 6. Head SHAs are only partially captured.
- PR #90 is OPEN/DRAFT/MERGEABLE at `197a78960c75ccf0647de11b1397b040c481404f`, based on integration `e158914...`; it is 101 commits ahead / 0 behind and changes 47 files. Latest CI failed (run 52483475248) and Vercel check failed. Preserve it as the only intended map/UI integration base; do not merge blindly.
- Canonical Main and integration are diverged: integration compares 1214 ahead / 1 behind with Main, merge base `f0bc115...`. Do not fast-forward or bulk merge.
