(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.SSCTopologyDiscovery = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const NODE_STATUSES = new Set(['VERIFIED_LIVE','SOURCE_ONLY','PARTIAL','BLOCKED','HISTORICAL','UNKNOWN']);
  const EDGE_STATUSES = new Set(['VERIFIED','DECLARED_ONLY','BLOCKED','HISTORICAL','UNKNOWN']);
  const SECRET_KEY = /(secret|token|password|credential|api[_-]?key|private[_-]?key|authorization|cookie)/i;
  const clean = value => typeof value === 'string' ? value.trim() : '';
  const iso = value => {
    const d = new Date(value);
    return Number.isFinite(d.getTime()) ? d.toISOString() : null;
  };
  function nodeStatus(resource) {
    const raw = clean(resource.status).toLowerCase();
    const evidence = clean(resource.evidence).toLowerCase();
    if (/historical|retired|archive/.test(raw)) return 'HISTORICAL';
    if (/blocked|failed|error|stopped|forbidden/.test(raw)) return 'BLOCKED';
    if (/partial|limited|unknown|not checked/.test(raw)) return 'PARTIAL';
    if (/verified[-_ ]live/.test(raw)) {
      if (/worker|agent|runner|execution/.test(clean(resource.kind).toLowerCase())) {
        return /(run|lease|heartbeat)/.test(evidence) && /(heartbeat|trace|receipt|authenticated)/.test(evidence) ? 'VERIFIED_LIVE' : 'SOURCE_ONLY';
      }
      return evidence ? 'VERIFIED_LIVE' : 'UNKNOWN';
    }
    if (/^active$|^deployed$|^connected$/.test(raw)) return 'PARTIAL';
    if (/source|configured|candidate|draft|branch|repo|tree|installed|available|idle|not configured/.test(raw)) return 'SOURCE_ONLY';
    return raw ? 'PARTIAL' : 'UNKNOWN';
  }
  function edgeStatus(edge) {
    const raw = clean(edge.status).toLowerCase();
    if (/historical|retired|archive/.test(raw)) return 'HISTORICAL';
    if (/blocked|failed|error/.test(raw)) return 'BLOCKED';
    if (/verified[-_ ]live/.test(raw) && /(trace|request[_ -]?id|receipt|observed[_ -]?traffic)/i.test(clean(edge.evidence))) return 'VERIFIED';
    return raw ? 'DECLARED_ONLY' : 'UNKNOWN';
  }
  function evidenceRef(record, kind) {
    const ref = { source: kind, summary: clean(record.evidence) || clean(record.notes) || 'No evidence summary supplied' };
    for (const [key, value] of Object.entries({authority:record.authority, url:record.url, version:record.version, updatedAt:iso(record.updated)})) {
      if (typeof value === 'string' && value.trim()) ref[key] = value.trim();
    }
    return ref;
  }
  function discoverTopology(catalog, options = {}) {
    if (!catalog || typeof catalog !== 'object') throw new TypeError('catalog must be an object');
    const resources = Array.isArray(catalog.resources) ? catalog.resources : [];
    const rawEdges = Array.isArray(catalog.edges) ? catalog.edges : [];
    const nodes = resources.filter(r => r && clean(r.id)).map(r => ({
      id: clean(r.id), type: clean(r.kind) || 'resource', label: clean(r.name) || clean(r.id),
      projectScope: clean(r.project) || 'UNSCOPED', status: nodeStatus(r),
      evidenceRef: evidenceRef(r, 'catalogue'), updatedAt: iso(r.updated),
      permissions: { presentationOnly: true, mayDispatch: false, mayMutate: false }
    })).sort((a,b) => a.id.localeCompare(b.id));
    const ids = new Set(nodes.map(n => n.id));
    const edges = rawEdges.filter(e => e && ids.has(clean(e.from)) && ids.has(clean(e.to))).map(e => ({
      id: `${clean(e.from)}->${clean(e.to)}:${clean(e.kind) || 'dependency'}`,
      from: clean(e.from), to: clean(e.to), kind: clean(e.kind) || 'dependency',
      label: clean(e.label) || clean(e.kind) || 'Dependency', status: edgeStatus(e),
      evidenceRef: { source: 'catalogue-edge', summary: clean(e.evidence) || 'No evidence summary supplied' }
    })).sort((a,b) => a.id.localeCompare(b.id));
    const errors = validateSnapshot({schemaVersion:'ssc.substrate-map.v1',capturedAt:iso(options.capturedAt) || '1970-01-01T00:00:00.000Z',sourceRevision:clean(options.sourceRevision) || 'catalogue-snapshot',mode:'read-only',scope:'SSC substrate catalogue',nodes,edges});
    if (errors.length) throw new Error(`Invalid topology projection: ${errors.map(e=>e.code).join(', ')}`);
    return { schemaVersion:'ssc.substrate-map.v1', capturedAt:iso(options.capturedAt) || '1970-01-01T00:00:00.000Z', sourceRevision:clean(options.sourceRevision) || 'catalogue-snapshot', mode:'read-only', scope:'SSC substrate catalogue', nodes, edges, health:{nodeCount:nodes.length,edgeCount:edges.length,unresolvedEdgeCount:rawEdges.length-edges.length,dispatchEnabled:false,productionMutationEnabled:false} };
  }
  function validateSnapshot(snapshot) {
    const errors=[];
    if (!snapshot || snapshot.schemaVersion !== 'ssc.substrate-map.v1') errors.push({code:'SCHEMA_VERSION'});
    if (!snapshot || !Array.isArray(snapshot.nodes) || !Array.isArray(snapshot.edges)) return [...errors,{code:'MISSING_GRAPH_ARRAYS'}];
    const ids=new Set();
    for (const n of snapshot.nodes) {
      if (!n || typeof n.id !== 'string' || !n.id) errors.push({code:'INVALID_NODE_ID'});
      else if (ids.has(n.id)) errors.push({code:'DUPLICATE_NODE_ID',id:n.id}); else ids.add(n.id);
      if (!n || !NODE_STATUSES.has(n.status)) errors.push({code:'INVALID_NODE_STATUS',id:n && n.id});
      if (!n || !n.evidenceRef || typeof n.evidenceRef.summary !== 'string') errors.push({code:'MISSING_NODE_EVIDENCE',id:n && n.id});
    }
    const edgeIds=new Set();
    for (const e of snapshot.edges) {
      if (!e || !e.id || edgeIds.has(e.id)) errors.push({code:'INVALID_OR_DUPLICATE_EDGE_ID',id:e && e.id}); else edgeIds.add(e.id);
      if (!e || !ids.has(e.from) || !ids.has(e.to)) errors.push({code:'DANGLING_EDGE',id:e && e.id});
      if (!e || !EDGE_STATUSES.has(e.status)) errors.push({code:'INVALID_EDGE_STATUS',id:e && e.id});
      if (!e || !e.evidenceRef || typeof e.evidenceRef.summary !== 'string') errors.push({code:'MISSING_EDGE_EVIDENCE',id:e && e.id});
    }
    return errors;
  }
  function redactSecrets(value) {
    if (Array.isArray(value)) return value.map(redactSecrets);
    if (!value || typeof value !== 'object') return value;
    const out={};
    for (const [key, item] of Object.entries(value)) if (!SECRET_KEY.test(key)) out[key]=redactSecrets(item);
    return out;
  }
  return {discoverTopology,validateSnapshot,redactSecrets};
});
