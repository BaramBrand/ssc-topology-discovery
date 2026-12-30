(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.SSCMapCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  function buildGraph(nodes, edges) {
    const safeNodes = (Array.isArray(nodes) ? nodes : []).map((n, i) => ({
      ...n,
      x: Number.isFinite(n.x) ? n.x : 120 + (i % 5) * 190,
      y: Number.isFinite(n.y) ? n.y : 100 + Math.floor(i / 5) * 150,
      radius: Number.isFinite(n.radius) ? n.radius : 26
    }));
    const ids = new Set(safeNodes.map(n => n.id));
    const safeEdges = (Array.isArray(edges) ? edges : []).filter(e => ids.has(e.from) && ids.has(e.to));
    return { nodes: safeNodes, edges: safeEdges };
  }
  function panViewport(view, dx, dy) {
    return { x: view.x + dx, y: view.y + dy, scale: view.scale };
  }
  function zoomAt(view, factor, px, py, min = 0.35, max = 2.8) {
    const scale = Math.max(min, Math.min(max, view.scale * factor));
    const worldX = (px - view.x) / view.scale;
    const worldY = (py - view.y) / view.scale;
    return { x: px - worldX * scale, y: py - worldY * scale, scale };
  }
  function screenToWorld(view, x, y) {
    return { x: (x - view.x) / view.scale, y: (y - view.y) / view.scale };
  }
  function worldToScreen(view, x, y) {
    return { x: view.x + x * view.scale, y: view.y + y * view.scale };
  }
  function preserveWorldCenter(view, oldWidth, oldHeight, newWidth, newHeight) {
    if (![oldWidth, oldHeight, newWidth, newHeight, view.scale].every(Number.isFinite) ||
        oldWidth <= 0 || oldHeight <= 0 || newWidth <= 0 || newHeight <= 0 || view.scale <= 0) {
      return { ...view };
    }
    const worldCenter = screenToWorld(view, oldWidth / 2, oldHeight / 2);
    return {
      x: newWidth / 2 - worldCenter.x * view.scale,
      y: newHeight / 2 - worldCenter.y * view.scale,
      scale: view.scale
    };
  }
  function resizeFromCorner(rect, corner, dx, dy, minWidth = 280, minHeight = 200, maxWidth = Infinity, maxHeight = Infinity) {
    let left = rect.left;
    let top = rect.top;
    let right = rect.left + rect.width;
    let bottom = rect.top + rect.height;
    if (corner.includes('w')) left = Math.max(0, Math.min(right - minWidth, left + dx));
    if (corner.includes('e')) right = Math.max(left + minWidth, Math.min(maxWidth, right + dx));
    if (corner.includes('n')) top = Math.max(0, Math.min(bottom - minHeight, top + dy));
    if (corner.includes('s')) bottom = Math.max(top + minHeight, Math.min(maxHeight, bottom + dy));
    return { left, top, width: right - left, height: bottom - top };
  }
  function getMinimapGeometry(viewportWidth, viewportHeight, mapWidth = 1300, mapHeight = 820, insetWidth = 154, insetHeight = 106, margin = 12) {
    const scale = Math.min(insetWidth / mapWidth, insetHeight / mapHeight);
    const width = mapWidth * scale;
    const height = mapHeight * scale;
    const boxX = Math.max(margin, viewportWidth - insetWidth - margin);
    const boxY = margin;
    return {
      x: boxX + (insetWidth - width) / 2,
      y: boxY + (insetHeight - height) / 2,
      width,
      height,
      mapWidth,
      mapHeight,
      scale,
      boxX,
      boxY,
      boxWidth: insetWidth,
      boxHeight: insetHeight
    };
  }
  function worldToMinimap(point, inset) {
    return { x: inset.x + point.x * inset.scale, y: inset.y + point.y * inset.scale };
  }
  function minimapToWorld(point, inset) {
    const x = Math.max(inset.x, Math.min(inset.x + inset.width, point.x));
    const y = Math.max(inset.y, Math.min(inset.y + inset.height, point.y));
    return {
      x: (x - inset.x) / inset.scale,
      y: (y - inset.y) / inset.scale
    };
  }
  function getViewportRectOnMinimap(view, viewportWidth, viewportHeight, inset) {
    const a = screenToWorld(view, 0, 0);
    const b = screenToWorld(view, viewportWidth, viewportHeight);
    const left = Math.max(0, Math.min(inset.mapWidth, a.x));
    const top = Math.max(0, Math.min(inset.mapHeight, a.y));
    const right = Math.max(0, Math.min(inset.mapWidth, b.x));
    const bottom = Math.max(0, Math.min(inset.mapHeight, b.y));
    const p1 = worldToMinimap({ x: left, y: top }, inset);
    const p2 = worldToMinimap({ x: right, y: bottom }, inset);
    return { x: p1.x, y: p1.y, width: Math.max(0, p2.x - p1.x), height: Math.max(0, p2.y - p1.y) };
  }
  function centerViewOnMinimapPoint(view, point, inset, viewportWidth, viewportHeight) {
    const world = minimapToWorld(point, inset);
    return {
      x: viewportWidth / 2 - world.x * view.scale,
      y: viewportHeight / 2 - world.y * view.scale,
      scale: view.scale
    };
  }
  return {
    buildGraph, panViewport, zoomAt, screenToWorld, worldToScreen, preserveWorldCenter,
    resizeFromCorner, getMinimapGeometry, worldToMinimap, minimapToWorld,
    getViewportRectOnMinimap, centerViewOnMinimapPoint
  };
});
