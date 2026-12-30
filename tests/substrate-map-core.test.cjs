const test = require('node:test');
const assert = require('node:assert/strict');
const core = require('../engine/substrate-map-core.js');

test('buildGraph preserves only edges with existing endpoints', () => {
  const graph = core.buildGraph(
    [{ id: 'a', x: 10, y: 20 }, { id: 'b' }],
    [{ from: 'a', to: 'b' }, { from: 'a', to: 'missing' }]
  );
  assert.equal(graph.nodes.length, 2);
  assert.equal(graph.edges.length, 1);
  assert.equal(graph.edges[0].from, 'a');
  assert.ok(Number.isFinite(graph.nodes[1].x));
  assert.ok(Number.isFinite(graph.nodes[1].y));
});

test('panViewport moves the visible world without changing zoom', () => {
  const next = core.panViewport({ x: 100, y: 50, scale: 1.5 }, -25, 40);
  assert.deepEqual(next, { x: 75, y: 90, scale: 1.5 });
});

test('zoomAt keeps the world point under the cursor stationary', () => {
  const view = { x: 40, y: 30, scale: 1 };
  const next = core.zoomAt(view, 2, 120, 90);
  const before = core.screenToWorld(view, 120, 90);
  const after = core.screenToWorld(next, 120, 90);
  assert.equal(next.scale, 2);
  assert.ok(Math.abs(before.x - after.x) < 1e-9);
  assert.ok(Math.abs(before.y - after.y) < 1e-9);
});

test('resizeFromCorner supports all four corners and enforces minimum dimensions', () => {
  const rect = { left: 100, top: 100, width: 500, height: 350 };
  const se = core.resizeFromCorner(rect, 'se', 50, 40, 280, 200);
  assert.deepEqual(se, { left: 100, top: 100, width: 550, height: 390 });
  const nw = core.resizeFromCorner(rect, 'nw', 40, 30, 280, 200);
  assert.deepEqual(nw, { left: 140, top: 130, width: 460, height: 320 });
  const clamped = core.resizeFromCorner(rect, 'se', -500, -500, 280, 200);
  assert.equal(clamped.width, 280);
  assert.equal(clamped.height, 200);
});

test('screenToWorld and worldToScreen are inverse transforms', () => {
  const view = { x: -70, y: 35, scale: 0.75 };
  const screen = core.worldToScreen(view, 450, 270);
  const world = core.screenToWorld(view, screen.x, screen.y);
  assert.ok(Math.abs(world.x - 450) < 1e-9);
  assert.ok(Math.abs(world.y - 270) < 1e-9);
});

test('minimap geometry keeps the full substrate in a stable inset box', () => {
  const inset = core.getMinimapGeometry(900, 600, 1300, 820, 160, 110, 12);
  assert.ok(inset.x >= 12);
  assert.ok(inset.y >= 12);
  assert.ok(inset.width <= 160);
  assert.ok(inset.height <= 110);
  assert.ok(Math.abs(inset.width / inset.height - 1300 / 820) < 1e-9);
});

test('minimap and world coordinates are inverse transforms', () => {
  const inset = core.getMinimapGeometry(900, 600, 1300, 820, 160, 110, 12);
  const point = core.worldToMinimap({ x: 725, y: 410 }, inset);
  const world = core.minimapToWorld(point, inset);
  assert.ok(Math.abs(world.x - 725) < 1e-9);
  assert.ok(Math.abs(world.y - 410) < 1e-9);
});

test('minimap click centers the main viewport on the clicked substrate point', () => {
  const view = { x: 0, y: 0, scale: 0.5 };
  const inset = core.getMinimapGeometry(800, 500, 1300, 820, 160, 110, 12);
  const point = core.worldToMinimap({ x: 900, y: 400 }, inset);
  const next = core.centerViewOnMinimapPoint(view, point, inset, 800, 500);
  const center = core.screenToWorld(next, 400, 250);
  assert.ok(Math.abs(center.x - 900) < 1e-9);
  assert.ok(Math.abs(center.y - 400) < 1e-9);
  assert.equal(next.scale, view.scale);
});

test('visible viewport rectangle gets smaller on the minimap when zooming in', () => {
  const inset = core.getMinimapGeometry(800, 500, 1300, 820, 160, 110, 12);
  const wide = core.getViewportRectOnMinimap({ x: 0, y: 0, scale: 0.5 }, 800, 500, inset);
  const zoomed = core.getViewportRectOnMinimap({ x: 0, y: 0, scale: 1 }, 800, 500, inset);
  assert.ok(zoomed.width < wide.width);
  assert.ok(zoomed.height < wide.height);
});

test('corner resize clamps the floating map inside supplied minimum dimensions', () => {
  const rect = { left: 700, top: 500, width: 500, height: 350 };
  const next = core.resizeFromCorner(rect, 'se', 1000, 1000, 320, 260, 1200, 800);
  assert.ok(next.left + next.width <= 1200);
  assert.ok(next.top + next.height <= 800);
});


test('preserveWorldCenter keeps the same substrate point centered when the map is resized', () => {
  const view = { x: -240, y: -110, scale: 0.8 };
  const before = core.screenToWorld(view, 400, 250);
  const resized = core.preserveWorldCenter(view, 800, 500, 1200, 700);
  const after = core.screenToWorld(resized, 600, 350);
  assert.ok(Math.abs(before.x - after.x) < 1e-9);
  assert.ok(Math.abs(before.y - after.y) < 1e-9);
  assert.equal(resized.scale, view.scale);
});
