/* ---------- Panels: drag to resize, show or hide, and the stage fills whatever is left ----------
   wide:   gear | stage over lists | settings, each with its own size
   bottom: small upright screens: the stage, then one panel at a time in a drawer below it
   side:   phones on their side: the stage, then one panel at a time beside it */
const LS_LAYOUT='msp.stagem.layout.v1',PANELS=['pal','lists','insp'],LAY0={pal:232,insp:300,lists:280,drawer:0,side:320,on:{pal:true,lists:true,insp:true},open:'pal'};
const layout=(()=>{let o={};try{o=JSON.parse(lsGet(LS_LAYOUT)||'{}')||{};}catch(e){}const r=Object.assign({},LAY0,{on:Object.assign({},LAY0.on)});
  for(const k of ['pal','insp','lists','drawer','side'])if(Number.isFinite(o[k])&&o[k]>=0)r[k]=o[k];for(const k of PANELS)if(o.on&&typeof o.on[k]==='boolean')r.on[k]=o.on[k];if(o.open===''||PANELS.includes(o.open))r.open=o.open;return r;})();
const saveLayout=()=>lsSet(LS_LAYOUT,JSON.stringify(layout));
let layKind='',lastOn=null,lastOpen='pal';
const layEl=$('#app'),paneEl={pal:$('#palette'),lists:$('#lists'),insp:$('#inspector')};
const SPLIT={pal:{el:$('#splitPal'),axis:'x',dir:1,min:150},insp:{el:$('#splitInsp'),axis:'x',dir:-1,min:220},lists:{el:$('#splitLists'),axis:'y',dir:-1,min:90},drawer:{el:$('#splitLists'),axis:'y',dir:-1,min:90},side:{el:$('#splitInsp'),axis:'x',dir:-1,min:220}};
const splitKeys=()=>layKind==='wide'?['pal','lists','insp']:[layKind==='side'?'side':'drawer'];
const paneOn=k=>layKind==='wide'?layout.on[k]:layout.open===k;
/* The largest a panel may be, so the stage always keeps some room. */
function layMax(k){const W=layEl.clientWidth,H=layEl.clientHeight-$('.bar').offsetHeight-$('.viewbar').offsetHeight;
  if(k==='lists')return Math.max(90,H-160);if(k==='drawer')return Math.max(90,H-$('#panelSeg').offsetHeight-130);if(k==='side')return Math.max(220,W-280);
  const other=k==='pal'?'insp':'pal';return Math.max(SPLIT[k].min,W-(layout.on[other]?Math.min(layout[other],W*.4):0)-360);}
const laySize=k=>Math.round(clamp(layout[k]||(k==='drawer'?layEl.clientHeight*.34:LAY0[k]),SPLIT[k].min,layMax(k)));
function applyLayout(){const W=innerWidth,H=innerHeight;const kind=W>1000?'wide':W>H&&H<560&&W>=600?'side':'bottom';
  if(kind!==layKind){layKind=kind;layEl.dataset.lay=kind;const seg=$('#panelSeg');if(kind==='wide')$('.bar').insertBefore(seg,$('#status'));else $('.center').insertBefore(seg,$('#sheetwrap'));}
  layEl.classList.toggle('tight',kind==='side'||(kind==='wide'&&W<1280));
  for(const k of PANELS){const on=paneOn(k);paneEl[k].hidden=!on;$(`#panelSeg [data-pane="${k}"]`).setAttribute('aria-pressed',on);}
  const any=PANELS.some(paneOn);$('#paneFull').setAttribute('aria-pressed',!any);
  const px=k=>laySize(k)+'px',st=layEl.style,wide=kind==='wide';
  st.setProperty('--pal',wide&&layout.on.pal?px('pal'):'0px');st.setProperty('--insp',wide&&layout.on.insp?px('insp'):'0px');st.setProperty('--lists',wide&&layout.on.lists?px('lists'):'0px');
  st.setProperty('--drawer',kind==='bottom'&&any?px('drawer'):'0px');st.setProperty('--side',kind==='side'&&any?px('side'):'0px');
  for(const s of new Set(Object.values(SPLIT).map(s=>s.el)))s.hidden=true;
  for(const k of splitKeys()){const s=SPLIT[k];if(wide?!layout.on[k]:!any)continue;s.el.hidden=false;s.el.dataset.size=k;const v=laySize(k);s.el.setAttribute('aria-valuenow',v);s.el.setAttribute('aria-valuemin',s.min);s.el.setAttribute('aria-valuemax',Math.round(layMax(k)));}}
function togglePane(k){if(layKind==='wide')layout.on[k]=!layout.on[k];else layout.open=layout.open===k?'':k;applyLayout();saveLayout();}
/* Only the stage: hide every panel, and bring the same ones back the next time. */
function toggleFull(){if(layKind==='wide'){if(PANELS.some(k=>layout.on[k])){lastOn=Object.assign({},layout.on);for(const k of PANELS)layout.on[k]=false;}else layout.on=lastOn||Object.assign({},LAY0.on);}
  else if(layout.open){lastOpen=layout.open;layout.open='';}else layout.open=lastOpen;applyLayout();saveLayout();}
document.querySelectorAll('#panelSeg [data-pane]').forEach(b=>b.onclick=()=>togglePane(b.dataset.pane));$('#paneFull').onclick=toggleFull;$('#collapseLists').onclick=()=>togglePane('lists');
document.addEventListener('keydown',e=>{if(e.key.toLowerCase()!=='f'||e.ctrlKey||e.metaKey||e.altKey||$('#ov')||/^(input|textarea|select)$/i.test(e.target.tagName||''))return;e.preventDefault();toggleFull();});
for(const el of [$('#splitPal'),$('#splitInsp'),$('#splitLists')]){let d=null;
  const set=v=>{const k=el.dataset.size;layout[k]=Math.round(clamp(v,SPLIT[k].min,layMax(k)));applyLayout();};
  el.addEventListener('pointerdown',e=>{if(e.button)return;e.preventDefault();el.setPointerCapture(e.pointerId);const s=SPLIT[el.dataset.size];d={s,at:s.axis==='x'?e.clientX:e.clientY,from:laySize(el.dataset.size)};el.classList.add('drag');});
  el.addEventListener('pointermove',e=>{if(d)set(d.from+((d.s.axis==='x'?e.clientX:e.clientY)-d.at)*d.s.dir);});
  const end=()=>{if(!d)return;d=null;el.classList.remove('drag');saveLayout();};el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
  el.addEventListener('dblclick',()=>{const k=el.dataset.size;layout[k]=LAY0[k];applyLayout();saveLayout();});
  el.addEventListener('keydown',e=>{const k=el.dataset.size,s=SPLIT[k],step=(e.shiftKey?60:15)*s.dir;const m=(s.axis==='x'?{ArrowLeft:-step,ArrowRight:step}:{ArrowUp:-step,ArrowDown:step})[e.key];if(!m)return;e.preventDefault();e.stopPropagation();set(laySize(k)+m);saveLayout();});}
window.addEventListener('resize',applyLayout);

