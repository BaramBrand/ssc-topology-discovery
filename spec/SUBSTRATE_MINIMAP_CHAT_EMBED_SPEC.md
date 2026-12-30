# SSC Substrate Minimap and Agent-Thread Embed Specification

**Spec ID:** SSC-UI-MAP-2026-12-30-01  
**Status:** PROTOTYPE / LOCAL STATIC ATLAS; canonical web-chat integration NOT IMPLEMENTED  
**Intended integration base:** existing `BaramBrand/Signal-sense-command` PR #90 (`integration/seed-brain-hud-worker-fabric-2026-12-28`) after its source/CI and continuity-diff review. Do not create a duplicate app or branch.

## 1. Product intent

Provide an original 2D tactical overview of the SSC substrate, inspired by the *interaction pattern* of real-time-strategy minimaps: the operator sees the whole environment at once, knows which region is currently in the main view, and can jump or pan to remote regions without losing context.

The map is a navigation and evidence-discovery surface, not an execution controller. It must not imply that a worker, queue, lease, deployment, route or agent is active merely because a node is drawn. Every node/edge carries an evidence status and source pointer.

Do not copy Blizzard artwork, map textures, icons, fonts, names, game assets or distinctive screen compositions. Use SSC's own topology, glyphs, labels, colors and visual language.

## 2. Two coordinated views

### A. Main substrate canvas

- Render the currently selected substrate region at the chosen zoom.
- Primary-button drag on open canvas space pans the world.
- Mouse wheel / trackpad scroll zooms around the pointer; plus/minus controls zoom around the center.
- Clicking a node selects it and opens the source/evidence detail panel.
- Double-click or an explicit “Focus” action may center and zoom to a node/group.
- Layout editing is an explicit mode. Nodes do not move merely because a user clicked or dragged the map in navigation mode.
- Optional layers: projects, source repositories/branches/PRs, workflows, workers/hosts, Workers, databases, KV/R2/Queues, AI/model providers, datasets, tools/connectors, deployments, artifacts and external handoffs.

### B. Overview minimap

- A compact top-right overview shows the full substrate extent, including off-screen regions.
- It displays all visible nodes and relationship strokes at overview scale.
- A viewport rectangle indicates the area represented by the main canvas.
- The rectangle shrinks when the main canvas zooms in and grows when it zooms out; it moves as the main canvas pans.
- Clicking anywhere in the overview recenters the main canvas on that substrate coordinate.
- Pressing and dragging the viewport rectangle continuously pans the main canvas.
- Clicking outside the viewport rectangle jumps to the chosen point, then dragging continues panning.
- The inset must clip coordinates to the map bounds and remain legible at small sizes.

## 3. Agent-thread embedding and PiP

### Embedded state

- The same map component can be hosted inside an agent conversation/thread side panel or as an attachment card in a message.
- The thread embed shows a compact overview by default and can expand inline.
- The component receives a `threadId` for view-state association only; do not ingest message content or grant agent authority merely because the map is embedded in a thread.
- The currently selected node and filters can be shared with the agent only through an explicit “Share map selection/context” action that shows the exact payload before sending.
- A static audit snapshot must show its snapshot timestamp and “not live telemetry” label.

### Picture-in-picture state

- “Pop out” moves the same map instance into a floating overlay; do not recreate it or reset its camera/selection.
- The overlay header is draggable and remains within the viewport.
- Four corner resize handles (NW, NE, SW, SE) resize the map; enforce minimum 320 × 260 CSS pixels and clamp to the available viewport. On narrow screens use a touch-friendly minimum, preserve the aspect/layout and avoid covering the chat composer.
- “Dock” returns the same instance to its original thread host.
- “Maximize/Restore” is separate from corner resize.
- Resizing must call the canvas resize observer and preserve world center and zoom. Docking must preserve node selection, filters and camera view.
- Pointer Events support pointer-based canvas drag and resize, including touch pointers where the browser dispatches them. Pinch-to-zoom is NOT IMPLEMENTED in the current local prototype; it remains a required follow-up before mobile interaction acceptance. Do not depend on hover-only controls.

## 4. Navigation and accessibility

- Tab focus reaches the canvas, map controls, node list and detail panel.
- Arrow keys pan; plus/minus zoom; Home restores the overview; Escape docks the PiP or closes a map detail overlay when appropriate.
- Provide named controls and textual node/edge status; color is never the sole status encoding.
- The viewport rectangle has an accessible description and keyboard movement alternative.
- Respect reduced motion; default panning is direct and predictable. Any easing must be optional and not impair precision.

## 5. Data contract

```json
{
  "schemaVersion": "ssc.substrate-map.v1",
  "snapshot": {
    "capturedAt": "ISO-8601",
    "sourceRevision": "git commit or inventory revision",
    "mode": "static | live-read-only",
    "scope": ["SSC", "PCG", "RF"]
  },
  "nodes": [{
    "id": "stable-resource-id",
    "type": "repository | branch | pr | worker | database | queue | provider | dataset | artifact | project | tool | deployment",
    "label": "display label",
    "projectScope": "SSC | PCG | RF | shared",
    "status": "VERIFIED_LIVE | SOURCE_ONLY | PARTIAL | BLOCKED | HISTORICAL | UNKNOWN",
    "evidenceRef": "immutable source pointer",
    "updatedAt": "ISO-8601",
    "position": {"x": 0, "y": 0},
    "permissions": {"read": true, "write": false, "dispatch": false}
  }],
  "edges": [{
    "id": "stable-edge-id",
    "from": "source-node-id",
    "to": "target-node-id",
    "kind": "DEPENDS_ON | DEPLOYS_TO | READS_FROM | WRITES_TO | AUTHORIZES | DISPATCHES_TO | MIRRORS | PRODUCES | HANDOFF_TO",
    "status": "VERIFIED | DECLARED_ONLY | BLOCKED | HISTORICAL | UNKNOWN",
    "evidenceRef": "source file, PR, receipt or runtime observation"
  }]
}
```

The map is derived from the searchable substrate catalog and canonical relationship registers. It must not become a second task database or service registry. Repository/PR/issue truth remains with the source-control provider; execution/task truth remains with the canonical SSC coordinator/D1; semantic retrieval remains with the Seed Brain/Vector subsystem; PCG and RF remain separate authorities.

## 6. Event contract

- `map:node-selected` — selected stable resource ID and evidence pointer.
- `map:viewport-changed` — camera center, zoom and visible bounds.
- `map:layer-filter-changed` — selected types/status/project scopes.
- `map:popout-opened` / `map:docked` — presentation-only state changes.
- `map:context-share-requested` — explicit request to share a selected resource/viewport summary; requires confirmation at the thread UI.

No map event can create a task, approve work, activate a queue, dispatch a worker, mutate D1, deploy a Worker or change production pause state.

## 7. Status and provenance rules

- `VERIFIED_LIVE`: direct current runtime evidence or authenticated receipt.
- `SOURCE_ONLY`: code/config/catalog exists but no execution/deployment proof.
- `PARTIAL`: some but not all prerequisites or paths verified.
- `BLOCKED`: a known gate, error or missing prerequisite prevents the claimed operation.
- `HISTORICAL`: evidence is dated and no longer establishes current state.
- `UNKNOWN`: no sufficiently reliable evidence.

Edges also distinguish `VERIFIED` traffic/dependency evidence from `DECLARED_ONLY` source/config relationships. A line on the map is never proof of traffic.

## 8. Acceptance tests

1. Overview shows the complete map bounds and a correctly scaled viewport rectangle.
2. Clicking an arbitrary overview coordinate recenters the main view at that world coordinate.
3. Dragging the overview viewport moves the main canvas continuously and keeps zoom unchanged.
4. Main canvas drag pans; zoom-at-pointer preserves the world coordinate under the cursor.
5. Viewport rectangle shrinks/grows as main zoom changes.
6. Pop-out preserves camera/selection; header drag stays inside the window.
7. All four corner handles resize; minimum dimensions and viewport boundaries are enforced.
8. Dock returns the same instance to the originating thread slot with state preserved.
9. Closing the thread preview while floating safely docks before removing the host.
10. Keyboard pan/zoom/reset controls work and the status/detail panel is text-accessible.
11. Search/filter/node selection never implies agent execution or performs a write.
12. Snapshot date, source revision and stale/unknown states are visible.
13. Resizing the PiP preserves the world coordinate at the canvas center while updating the minimap viewport rectangle.
14. Mobile touch drag works; pinch zoom is separately tested before being claimed complete.

## 9. Current local prototype implementation

`index.html`, `substrate-map-core.js`, `substrate-map-ui.js`, and `tests/substrate-map-core.test.cjs` implement a local static demonstration. It now includes:

- Drag-to-pan and pointer-centered zoom.
- An overview inset with click-to-jump and drag-to-pan viewport rectangle.
- Visible-area rectangle that changes size with zoom.
- Explicit node-arrangement mode.
- Pop-out PiP, draggable header, four resize corners, maximize/restore and dock-back.
- A sample agent-thread preview that hosts the same map instance.
- Keyboard pan/zoom/reset. The map preserves the visible substrate center when the PiP is resized. Pinch-to-zoom is not yet implemented; pointer-based drag works, but mobile gesture acceptance remains incomplete.

This is not yet embedded in the live SSC chat client. The sample thread is labelled as a prototype and is not connected to an agent session. It has no live data feed and no write/dispatch path.

## 10. Interaction references

These references support the general interaction pattern, not copied artwork or proprietary implementation:

- Observer RTS framework paper describes the minimap as the scaled overview, with the currently displayed viewport indicated separately: https://www.sciencedirect.com/science/article/pii/S2352711025003875
- RTS minimap implementation tutorial explains a view rectangle that changes size with zoom and moves with the main camera: https://medium.com/codex/making-a-rts-game-14-adding-a-minimap-and-fog-of-war-2-3-unity-c-bcb4e8da7593
- Minimap design documentation covers navigation, object markers, expand-to-full-map and the overview approach: https://nickmaltbie.com/MinimapTools/docs/manual/minimap-design.html
- UI Pattern Atlas covers click/drag viewport navigation and keyboard/accessibility alternatives: https://ui-pattern-atlas.pages.dev/en/patterns/minimap
