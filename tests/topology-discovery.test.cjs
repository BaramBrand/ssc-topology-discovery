const test = require('node:test');
const assert = require('node:assert/strict');
const { discoverTopology, validateSnapshot } = require('../engine/topology-discovery.js');

test('projects catalogue resources into stable topology nodes and preserves source provenance', () => {
  const result = discoverTopology({resources:[{id:'worker:alpha',name:'Alpha',kind:'worker',project:'SSC',status:'VERIFIED-LIVE',authority:'Cloudflare',updated:'2026-12-30',evidence:'authenticated heartbeat'}],edges:[]});
  assert.equal(result.schemaVersion,'ssc.substrate-map.v1');
  assert.equal(result.nodes[0].id,'worker:alpha');
  assert.equal(result.nodes[0].status,'VERIFIED_LIVE');
  assert.equal(result.nodes[0].evidenceRef.authority,'Cloudflare');
  assert.equal(result.nodes[0].evidenceRef.summary,'authenticated heartbeat');
});

test('does not promote configured or merely deployed-looking resources to live execution', () => {
  const result = discoverTopology({resources:[
    {id:'worker:configured',name:'Configured',kind:'worker',status:'configured',evidence:'config file'},
    {id:'worker:failed',name:'Failed',kind:'worker',status:'FAILED',evidence:'build log'}
  ],edges:[]});
  assert.equal(result.nodes[0].status,'SOURCE_ONLY');
  assert.equal(result.nodes[1].status,'BLOCKED');
});

test('drops dangling edges and labels declared dependencies as DECLARED_ONLY', () => {
  const result = discoverTopology({resources:[{id:'a',name:'A',kind:'service'},{id:'b',name:'B',kind:'database'}],edges:[
    {from:'a',to:'b',kind:'binding',status:'configured',evidence:'manifest'},
    {from:'a',to:'missing',kind:'binding',status:'VERIFIED-LIVE',evidence:'bad ref'}
  ]});
  assert.equal(result.edges.length,1);
  assert.equal(result.edges[0].status,'DECLARED_ONLY');
});

test('sorts nodes and edges deterministically independent of input order', () => {
  const a={id:'a',name:'A',kind:'service'}, b={id:'b',name:'B',kind:'database'};
  const x=discoverTopology({resources:[a,b],edges:[{from:'a',to:'b',kind:'uses'}]});
  const y=discoverTopology({resources:[b,a],edges:[{from:'a',to:'b',kind:'uses'}]});
  assert.deepEqual(x,y);
});

test('validates schema, unique IDs and edge endpoints', () => {
  const good=discoverTopology({resources:[{id:'a',name:'A',kind:'service'}],edges:[]});
  assert.deepEqual(validateSnapshot(good),[]);
  const bad={...good,nodes:[...good.nodes,{...good.nodes[0]}]};
  assert.ok(validateSnapshot(bad).some(x=>x.code==='DUPLICATE_NODE_ID'));
});

test('treats catalogue strings as inert data and excludes secrets-like fields', () => {
  const result=discoverTopology({resources:[{id:'a',name:'<script>alert(1)</script>',kind:'service',token:'abc123',api_key:'secret',notes:'normal'}],edges:[]});
  assert.equal(result.nodes[0].label,'<script>alert(1)</script>');
  assert.equal('token' in result.nodes[0],false);
  assert.equal('api_key' in result.nodes[0],false);
});
