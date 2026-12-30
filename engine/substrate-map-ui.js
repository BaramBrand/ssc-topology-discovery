(() => {
  'use strict';
  const DATA = window.SSC_SUBSTRATE_DATA;
  const Core = window.SSCMapCore;
  if (!DATA || !Core) return;

  const dock = document.getElementById('sscMapDock');
  const frame = document.getElementById('sscMapFrame');
  const canvas = document.getElementById('sscSubstrateCanvas');
  if (!dock || !frame || !canvas) return;
  const ctx = canvas.getContext('2d');
  let lastCanvasSize = { width: 0, height: 0 };
  const byId = new Map(DATA.resources.map(r => [r.id, r]));
  const resource = (id) => byId.get(id);
  const nodes = [
    {id:'ssc',name:'SSC · CONTROL PLANE',type:'project',project:'SSC',x:510,y:340,radius:36,status:'SOURCE',detail:'Canonical SSC monorepo and governed control plane.'},
    {id:'pcg',name:'PCG · RESEARCH',type:'project',project:'PCG',x:170,y:670,radius:32,status:'SOURCE',detail:'Independent public-interest research and governance project.'},
    {id:'rf',name:'REVENUE FOUNDRY',type:'project',project:'RF',x:820,y:670,radius:32,status:'SOURCE',detail:'Separate commercial validation and service-design library.'},
    {id:'github',name:'GITHUB · SOURCE AUTHORITY',type:'source-control',x:170,y:360,radius:30,status:'LIVE',resourceId:'github:BaramBrand/Signal-sense-command'},
    {id:'gitlab',name:'GITLAB · SECONDARY DEV',type:'source-control',x:180,y:500,radius:25,status:'PARTIAL',detail:'One private SSC project; zero merge requests observed; provisioning push pipelines failing.'},
    {id:'coordinator',name:'A2A COORDINATOR',type:'worker-api',x:510,y:170,radius:31,status:'PARTIAL',resourceId:'cloudflare:worker:a2a-continuity-coordinator',detail:'Canonical task/API boundary. Only GET / and GET /health verified in current audit.'},
    {id:'d1',name:'A2A WORKSPACE D1',type:'database',x:510,y:275,radius:29,status:'BLOCKED',resourceId:'cloudflare:d1:a2a_workspace_registry',detail:'29 tasks, 0 production agent_runs, paused; schema compatibility and approval metadata remain unresolved.'},
    {id:'runner',name:'ISOLATED RUNNER',type:'execution',x:510,y:470,radius:29,status:'BLOCKED',detail:'No authenticated, enrolled, no-cost coding worker/host verified.'},
    {id:'queue',name:'QUEUES · 0 CONSUMERS',type:'queue',x:690,y:470,radius:26,status:'SOURCE',detail:'Three existing queues; zero producers, consumers and backlog.'},
    {id:'hud',name:'SSC HUD · READ-ONLY',type:'observability',x:315,y:160,radius:27,status:'LIVE',resourceId:'cloudflare:worker:ssc-hud',detail:'Deployed read-only cockpit; not a task authority.'},
    {id:'seed',name:'SEED BRAIN',type:'inference',x:790,y:170,radius:29,status:'LIVE',resourceId:'cloudflare:worker:seed-edge-brain',detail:'Deployed inference and semantic-memory subsystem, separate from Factory dispatch.'},
    {id:'upstash',name:'UPSTASH VECTOR',type:'semantic-memory',x:970,y:190,radius:27,status:'LIVE',resourceId:'upstash:vector:Seed-semantic-memory',detail:'312-vector semantic retrieval index; not task or queue authority.'},
    {id:'vercel',name:'VERCEL · SSC WEB',type:'hosting',x:105,y:190,radius:27,status:'BLOCKED',resourceId:'vercel:ssc',detail:'SSC project live=false; latest deployment build/resource provisioning failed.'},
    {id:'pages',name:'CLOUDFLARE PAGES',type:'hosting',x:1050,y:350,radius:27,status:'LIVE',resourceId:'cloudflare:pages:ssc-oss-resource-catalog',detail:'Static resource catalogue deployed separately; not canonical SSC control center.'},
    {id:'neon',name:'NEON · PROVIDER REGISTRY',type:'database',x:860,y:390,radius:26,status:'LIVE',resourceId:'neon:ssc-provider-adapter-registry',detail:'One Free Postgres project; provider metadata, not canonical task authority.'},
    {id:'agentgrid',name:'AGENTGRID · ARTIFACTS',type:'artifact',x:720,y:560,radius:26,status:'PARTIAL',detail:'SSC/PCG/RF evidence libraries. Read-only in this audit.'},
    {id:'crosswalk',name:'CROSSWALK · HANDOFFS',type:'communications',x:970,y:570,radius:25,status:'PARTIAL',detail:'Communication and task mirror; not Factory execution authority.'},
    {id:'flutter',name:'FLUTTERGO · SSC UI',type:'mobile',x:100,y:565,radius:25,status:'SOURCE',detail:'58-file, 16-screen UI prototype; local mock catalogue, backend stopped, GitHub unlinked.'},
    {id:'ronda',name:'RONDA',type:'development',x:320,y:650,radius:23,status:'SOURCE',detail:'PCG and pirate projects listed; no SSC project.'},
    {id:'hf',name:'HUGGING FACE',type:'datasets',x:1110,y:170,radius:25,status:'PARTIAL',detail:'Seven private datasets, zero models and zero Spaces. Private dataset terms and training restrictions apply.'},
    {id:'tinyfish',name:'TINYFISH',type:'browser-agent',x:1110,y:500,radius:23,status:'BLOCKED',detail:'Metered wallet; do not dispatch under $0 policy.'},
    {id:'wordpress',name:'WORDPRESS · PRIVATE SHELL',type:'hosting',x:1100,y:690,radius:23,status:'SOURCE',detail:'Private, unlaunched shell; not canonical web deployment.'},
    {id:'repo_ssc',name:'SSC MONOREPO · 118 BRANCHES',type:'repository',x:150,y:755,radius:14,status:'SOURCE',resourceId:'github:BaramBrand/Signal-sense-command',detail:'Canonical private repository. Main is placeholder-like; substantive work is distributed across divergent integration and feature branches.'},
    {id:'repo_pcg',name:'PCG · PUBLIC RESEARCH',type:'repository',x:305,y:755,radius:14,status:'SOURCE',resourceId:'github:BaramBrand/Project-Common-Ground',detail:'Independent public repository. Governance, research standards, integrity workflows and archive taxonomy.'},
    {id:'repo_seedstack',name:'SEED STACK · EDGE BRAIN',type:'repository',x:460,y:755,radius:14,status:'PARTIAL',resourceId:'github:BaramBrand/seed-stack',detail:'Separate edge-worker and scheduled workflow source; CI contains unresolved scheduled-run failures.'},
    {id:'repo_factory',name:'SSC-FACTORY-2026 · 81 BRANCHES',type:'repository',x:615,y:755,radius:14,status:'SOURCE',resourceId:'github:BaramBrand/SSC-Factory-2026',detail:'Separate repository; default main is README-only. Branches preserve historical/feature lineage, not 81 running factories.'},
    {id:'repo_templates',name:'WORKER TEMPLATES',type:'repository',x:770,y:755,radius:14,status:'SOURCE',resourceId:'github:BaramBrand/worker-templates',detail:'Source-only worker/schema templates; not proof of enrolled workers.'},
    {id:'repo_swarm',name:'SWARM CONTROL · RETIRED',type:'repository',x:925,y:755,radius:14,status:'HISTORICAL',resourceId:'github:BaramBrand/swarm-factory-control',detail:'Standalone dispatcher retired by merged safety PR; preserve but do not activate.'},
    {id:'repo_pirate',name:'PIRATE CMS · SEPARATE APP',type:'repository',x:1080,y:755,radius:14,status:'SOURCE',resourceId:'github:BaramBrand/pirate',detail:'Separate 134-file Astro/TypeScript CMS project; not SSC core.'},
    {id:'repo_commerce',name:'NEXT.JS COMMERCE STARTER',type:'repository',x:1230,y:755,radius:14,status:'SOURCE',resourceId:'github:BaramBrand/nextjs-commerce',detail:'Separate commerce starter; no Vercel deployment was returned.'}
  ];
  const edges = [
    ['ssc','github','source'],['ssc','coordinator','authority'],['coordinator','d1','task-state'],['coordinator','runner','claim-gate'],['coordinator','queue','outbox'],['hud','coordinator','read-only'],['seed','upstash','semantic-retrieval'],['ssc','vercel','deploy-target'],['ssc','gitlab','secondary-mirror'],['ssc','neon','provider-metadata'],['ssc','agentgrid','artifact-mirror'],['ssc','crosswalk','handoff-mirror'],['ssc','flutter','mobile-prototype'],['pcg','agentgrid','separate-project'],['rf','agentgrid','separate-project'],['pcg','github','public-repo'],['rf','github','no-canonical-repo'],['hf','ssc','dataset-assets'],['pages','ssc','static-catalog'],['ronda','pcg','prototype'],['tinyfish','ssc','metered-tool'],['wordpress','ssc','private-shell'],['runner','queue','gated-execution'],['seed','coordinator','adapter-not-authority'],['github','repo_ssc','repository'],['github','repo_pcg','repository'],['github','repo_seedstack','repository'],['github','repo_factory','repository'],['github','repo_templates','repository'],['github','repo_swarm','repository'],['github','repo_pirate','repository'],['github','repo_commerce','repository'],['repo_ssc','ssc','canonical-product-source'],['repo_pcg','pcg','independent-project-source'],['repo_seedstack','seed','seed-brain-source'],['repo_factory','ssc','separate-factory-lineage']
  ].map(([from,to,label])=>({from,to,label}));
  const graph = Core.buildGraph(nodes, edges);
  const saved = (() => { try { return JSON.parse(localStorage.getItem('ssc.substrateMap.layout.v1') || '{}'); } catch { return {}; } })();
  for (const n of graph.nodes) if (saved[n.id] && Number.isFinite(saved[n.id].x) && Number.isFinite(saved[n.id].y)) { n.x=saved[n.id].x; n.y=saved[n.id].y; }
  const state = {view:{x:0,y:0,scale:0.58},floating:false,layoutEdit:false,drag:null,selected:'ssc',full:false,inset:null,threadEmbedded:false};
  const statusColor = {LIVE:'#4ed39a',SOURCE:'#e5c16e',PARTIAL:'#f0a65b',BLOCKED:'#f06b70',HISTORICAL:'#a9a9a9'};
  const typeColor = {project:'#b69aff','source-control':'#7cc8ff','worker-api':'#7ce2d8',database:'#9ab3ff',execution:'#f47f88',queue:'#d9c27d',observability:'#80d5aa',inference:'#ca9bff','semantic-memory':'#86b7ed',hosting:'#80a1cb',artifact:'#e9c27a',communications:'#b6a1d9',mobile:'#e7a3cf',development:'#c6b38f',datasets:'#9bd2a6','browser-agent':'#df9a9a'};
  const selectedNode = () => graph.nodes.find(n=>n.id===state.selected);
  const resizeCanvas = () => {
    const rect=frame.getBoundingClientRect(); if(!rect.width||!rect.height)return;
    if(lastCanvasSize.width>0 && lastCanvasSize.height>0) {
      state.view=Core.preserveWorldCenter(state.view,lastCanvasSize.width,lastCanvasSize.height,rect.width,rect.height);
    }
    lastCanvasSize={width:rect.width,height:rect.height};
    const dpr=Math.max(1,Math.min(2,window.devicePixelRatio||1));
    canvas.width=Math.round(rect.width*dpr); canvas.height=Math.round(rect.height*dpr);
    canvas.style.width=rect.width+'px'; canvas.style.height=rect.height+'px';
    ctx.setTransform(dpr,0,0,dpr,0,0); draw();
  };
  function draw(){
    const w=frame.clientWidth,h=frame.clientHeight;if(!w||!h)return;
    ctx.clearRect(0,0,w,h);
    ctx.fillStyle='#06130f';ctx.fillRect(0,0,w,h);
    ctx.save();ctx.translate(state.view.x,state.view.y);ctx.scale(state.view.scale,state.view.scale);
    ctx.strokeStyle='#173a2b';ctx.lineWidth=1/state.view.scale;
    for(let x=0;x<=1300;x+=50){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,820);ctx.stroke();}
    for(let y=0;y<=820;y+=50){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(1300,y);ctx.stroke();}
    const map=new Map(graph.nodes.map(n=>[n.id,n]));
    for(const e of graph.edges){const a=map.get(e.from),b=map.get(e.to);if(!a||!b)continue;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.strokeStyle=e.label==='authority'||e.label==='task-state'?'#62c8a1':e.label==='gated-execution'?'#e8a264':'#456b58';ctx.globalAlpha=.72;ctx.lineWidth=(e.label==='authority'?3:1.7)/state.view.scale;ctx.stroke();ctx.globalAlpha=1;}
    for(const n of graph.nodes){
      const color=statusColor[n.status]||'#aab8b0';
      ctx.beginPath();ctx.arc(n.x,n.y,n.radius,0,Math.PI*2);ctx.fillStyle='#0b2118';ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=(state.selected===n.id?4:2.3)/state.view.scale;ctx.stroke();
      if(state.selected===n.id){ctx.beginPath();ctx.arc(n.x,n.y,n.radius+7,0,Math.PI*2);ctx.strokeStyle='#efffe9';ctx.lineWidth=1.5/state.view.scale;ctx.stroke();}
      ctx.fillStyle=typeColor[n.type]||'#e0efe2';ctx.font=`bold ${Math.max(10,12/state.view.scale)}px ui-monospace,monospace`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(n.name.length>24?n.name.slice(0,23)+'…':n.name,n.x,n.y+n.radius+15);
    }
    ctx.restore();
    drawInset(w,h);
    const n=selectedNode();
    document.getElementById('sscMapSelected').textContent=n?`${n.name} · ${n.status} · ${n.detail||''}`:'';
    document.getElementById('sscMapZoom').textContent=Math.round(state.view.scale*100)+'%';
  }
  function drawInset(w,h){
    const inset = Core.getMinimapGeometry(w,h,1300,820,164,116,12);
    state.inset = inset;
    ctx.save();
    ctx.fillStyle='#091c14';ctx.strokeStyle='#5b9874';ctx.lineWidth=1;
    ctx.fillRect(inset.boxX,inset.boxY,inset.boxWidth,inset.boxHeight);
    ctx.strokeRect(inset.boxX,inset.boxY,inset.boxWidth,inset.boxHeight);
    ctx.beginPath();ctx.rect(inset.x,inset.y,inset.width,inset.height);ctx.clip();
    for(const e of graph.edges){
      const a=graph.nodes.find(n=>n.id===e.from),b=graph.nodes.find(n=>n.id===e.to);
      if(!a||!b)continue;
      const pa=Core.worldToMinimap(a,inset),pb=Core.worldToMinimap(b,inset);
      ctx.beginPath();ctx.moveTo(pa.x,pa.y);ctx.lineTo(pb.x,pb.y);
      ctx.strokeStyle='#416c56';ctx.lineWidth=.8;ctx.stroke();
    }
    for(const n of graph.nodes){
      const p=Core.worldToMinimap(n,inset);
      ctx.beginPath();ctx.arc(p.x,p.y,2.5,0,Math.PI*2);
      ctx.fillStyle=statusColor[n.status]||'#9da';ctx.fill();
    }
    const r=Core.getViewportRectOnMinimap(state.view,w,h,inset);
    ctx.fillStyle='#fff1a322';ctx.fillRect(r.x,r.y,r.width,r.height);
    ctx.strokeStyle='#fff1a3';ctx.lineWidth=1.6;ctx.strokeRect(r.x,r.y,r.width,r.height);
    ctx.restore();
    ctx.save();ctx.fillStyle='#d5eedc';ctx.font='10px ui-monospace,monospace';ctx.textAlign='left';ctx.textBaseline='top';
    ctx.fillText('OVERVIEW · DRAG VIEWPORT',inset.boxX+5,inset.boxY+3);
    ctx.restore();
  }
  function getLocalPoint(evt){const r=canvas.getBoundingClientRect();return {x:evt.clientX-r.left,y:evt.clientY-r.top};}
  function findNode(point){const world=Core.screenToWorld(state.view,point.x,point.y);for(let i=graph.nodes.length-1;i>=0;i--){const n=graph.nodes[i];if(Math.hypot(world.x-n.x,world.y-n.y)<=n.radius+7)return n;}return null;}
  function saveLayout(){try{const value=Object.fromEntries(graph.nodes.map(n=>[n.id,{x:n.x,y:n.y}]));localStorage.setItem('ssc.substrateMap.layout.v1',JSON.stringify(value));}catch{}}
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    const p=getLocalPoint(e),g=state.inset;
    const inInset=!!g&&p.x>=g.boxX&&p.x<=g.boxX+g.boxWidth&&p.y>=g.boxY&&p.y<=g.boxY+g.boxHeight;
    const hit=inInset?null:findNode(p);
    const mode=inInset?'minimap':(hit&&state.layoutEdit?'node':'pan');
    state.drag={pointerId:e.pointerId,startX:e.clientX,startY:e.clientY,lastX:e.clientX,lastY:e.clientY,moved:false,hitId:hit?.id??null,mode};
    if(mode==='minimap')state.view=Core.centerViewOnMinimapPoint(state.view,p,g,frame.clientWidth,frame.clientHeight);
    canvas.setPointerCapture(e.pointerId);canvas.classList.add('grabbing');e.preventDefault();draw();
  });
  canvas.addEventListener('pointermove',e=>{
    if(!state.drag){
      const p=getLocalPoint(e),g=state.inset;
      const inInset=!!g&&p.x>=g.boxX&&p.x<=g.boxX+g.boxWidth&&p.y>=g.boxY&&p.y<=g.boxY+g.boxHeight;
      canvas.style.cursor=inInset?'crosshair':'grab';return;
    }
    const d=state.drag,dx=e.clientX-d.lastX,dy=e.clientY-d.lastY;
    if(Math.hypot(e.clientX-d.startX,e.clientY-d.startY)>4)d.moved=true;
    if(d.mode==='minimap'){
      const p=getLocalPoint(e);state.view=Core.centerViewOnMinimapPoint(state.view,p,state.inset,frame.clientWidth,frame.clientHeight);
    } else if(d.mode==='node'&&d.hitId){
      const n=graph.nodes.find(x=>x.id===d.hitId);if(n){n.x+=dx/state.view.scale;n.y+=dy/state.view.scale;}
    } else state.view=Core.panViewport(state.view,dx,dy);
    d.lastX=e.clientX;d.lastY=e.clientY;draw();
  });
  const endPointer=e=>{if(!state.drag)return;const d=state.drag;if(!d.moved&&d.hitId){state.selected=d.hitId;const n=selectedNode();if(n?.resourceId){const r=byId.get(n.resourceId);if(r){const q=document.getElementById('q');q.value=r.name; q.dispatchEvent(new Event('input'));}}}if(d.mode==='node'&&d.moved)saveLayout();state.drag=null;canvas.classList.remove('grabbing');draw();};
  canvas.addEventListener('pointerup',endPointer);canvas.addEventListener('pointercancel',endPointer);
  canvas.addEventListener('wheel',e=>{e.preventDefault();const p=getLocalPoint(e);state.view=Core.zoomAt(state.view,e.deltaY<0?1.12:.89,p.x,p.y);draw();},{passive:false});
  document.getElementById('sscMapZoomIn').onclick=()=>{const w=frame.clientWidth,h=frame.clientHeight;state.view=Core.zoomAt(state.view,1.2,w/2,h/2);draw();};
  document.getElementById('sscMapZoomOut').onclick=()=>{const w=frame.clientWidth,h=frame.clientHeight;state.view=Core.zoomAt(state.view,.83,w/2,h/2);draw();};
  document.getElementById('sscMapReset').onclick=()=>{state.view={x:0,y:0,scale:.58};draw();};
  document.getElementById('sscMapEdit').onclick=e=>{state.layoutEdit=!state.layoutEdit;e.currentTarget.classList.toggle('active',state.layoutEdit);e.currentTarget.textContent=state.layoutEdit?'Layout edit: ON':'Arrange nodes';};
  document.getElementById('sscMapExport').onclick=()=>{const blob=new Blob([JSON.stringify({version:1,nodes:graph.nodes.map(n=>({id:n.id,x:n.x,y:n.y})),edges:graph.edges},null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='ssc-substrate-map-layout.json';a.click();URL.revokeObjectURL(a.href);};
  const popBtn=document.getElementById('sscMapPop');const dockBtn=document.getElementById('sscMapDockBtn');
  function floatMap(){
    state.floating=true;dock.classList.add('floating');
    const width=Math.max(320,Math.min(720,window.innerWidth-24));
    const height=Math.max(260,Math.min(520,window.innerHeight-24));
    dock.style.width=width+'px';dock.style.height=height+'px';
    dock.style.left=Math.max(12,window.innerWidth-width-24)+'px';dock.style.top='72px';
    popBtn.hidden=true;dockBtn.hidden=false;resizeCanvas();
  }
  function dockMap(){
    state.floating=false;dock.classList.remove('floating');
    dock.style.left='';dock.style.top='';dock.style.width='';dock.style.height='';
    popBtn.hidden=false;dockBtn.hidden=true;resizeCanvas();
  }
  popBtn.onclick=floatMap;dockBtn.onclick=dockMap;
  const header=document.getElementById('sscMapHeader');
  header.addEventListener('pointerdown',e=>{if(!state.floating||e.target.closest('button'))return;const r=dock.getBoundingClientRect();state.headerDrag={x:e.clientX-r.left,y:e.clientY-r.top};header.setPointerCapture(e.pointerId);});
  header.addEventListener('pointermove',e=>{if(!state.headerDrag||!state.floating)return;dock.style.left=Math.max(0,Math.min(window.innerWidth-dock.offsetWidth,e.clientX-state.headerDrag.x))+'px';dock.style.top=Math.max(0,Math.min(window.innerHeight-80,e.clientY-state.headerDrag.y))+'px';});
  const headerEnd=()=>{state.headerDrag=null;};header.addEventListener('pointerup',headerEnd);header.addEventListener('pointercancel',headerEnd);
  for(const handle of dock.querySelectorAll('[data-resize]')){
    handle.addEventListener('pointerdown',e=>{if(!state.floating)return;const rect=dock.getBoundingClientRect();state.resize={corner:handle.dataset.resize,startX:e.clientX,startY:e.clientY,rect:{left:rect.left,top:rect.top,width:rect.width,height:rect.height}};handle.setPointerCapture(e.pointerId);e.preventDefault();e.stopPropagation();});
    handle.addEventListener('pointermove',e=>{if(!state.resize)return;const r=Core.resizeFromCorner(state.resize.rect,state.resize.corner,e.clientX-state.resize.startX,e.clientY-state.resize.startY,320,260,window.innerWidth,window.innerHeight);dock.style.left=r.left+'px';dock.style.top=r.top+'px';dock.style.width=r.width+'px';dock.style.height=r.height+'px';resizeCanvas();});
    handle.addEventListener('pointerup',()=>state.resize=null);handle.addEventListener('pointercancel',()=>state.resize=null);
  }
  document.getElementById('sscMapFull').onclick=()=>{state.full=!state.full;dock.classList.toggle('maximized',state.full);document.getElementById('sscMapFull').textContent=state.full?'Restore':'Maximize';resizeCanvas();};
  canvas.addEventListener('keydown',e=>{
    const step=72;
    if(e.key==='ArrowLeft'){state.view=Core.panViewport(state.view,step,0);}
    else if(e.key==='ArrowRight'){state.view=Core.panViewport(state.view,-step,0);}
    else if(e.key==='ArrowUp'){state.view=Core.panViewport(state.view,0,step);}
    else if(e.key==='ArrowDown'){state.view=Core.panViewport(state.view,0,-step);}
    else if(e.key==='+'||e.key==='='){state.view=Core.zoomAt(state.view,1.15,frame.clientWidth/2,frame.clientHeight/2);}
    else if(e.key==='-'){state.view=Core.zoomAt(state.view,.87,frame.clientWidth/2,frame.clientHeight/2);}
    else if(e.key==='Home'){state.view={x:0,y:0,scale:.58};}
    else return;
    e.preventDefault();draw();
  });
  const threadPreview=document.getElementById('sscThreadPreview');
  const threadSlot=document.getElementById('sscThreadMapSlot');
  const mapHome=document.getElementById('sscMapHome');
  const threadToggle=document.getElementById('sscThreadDemoToggle');
  const threadClose=document.getElementById('sscThreadDemoClose');
  function openThreadPreview(){
    if(!threadPreview||!threadSlot||!mapHome)return;
    threadPreview.hidden=false;threadSlot.appendChild(dock);state.threadEmbedded=true;
    threadToggle.textContent='Close agent-thread preview';resizeCanvas();
  }
  function closeThreadPreview(){
    if(!threadPreview||!mapHome)return;
    if(state.floating)dockMap();mapHome.appendChild(dock);threadPreview.hidden=true;state.threadEmbedded=false;
    threadToggle.textContent='Open agent-thread map preview';resizeCanvas();
  }
  if(threadToggle)threadToggle.onclick=()=>threadPreview.hidden?openThreadPreview():closeThreadPreview();
  if(threadClose)threadClose.onclick=closeThreadPreview;
  window.addEventListener('resize',resizeCanvas);
  if('ResizeObserver'in window)new ResizeObserver(resizeCanvas).observe(frame);else setTimeout(resizeCanvas,50);
  dock.querySelectorAll('[data-resize]').forEach(x=>x.hidden=true);
  const ro=new MutationObserver(()=>{dock.querySelectorAll('[data-resize]').forEach(x=>x.hidden=!state.floating);});ro.observe(dock,{attributes:true,attributeFilter:['class']});
  draw();
})();
