/* The stage set for StageQ: everything on the plot that is not a light or a truss, plus the deck, the steps and the room.
   It travels inside the lighting template as `stage.set`, so one file holds the whole stage. StageQ versions that don't
   know it skip it and load the lights as before.
   Measures are metres, the way StageQ has them: x from the middle of the stage (+ is audience right), y up from the
   deck, z from the back of the deck towards the audience. `rot` is degrees clockwise seen from above. */
function makeStageSet(A){
  const r2=v=>Math.round(v*100)/100,R=Math.PI/180;
  const NOTES=['zone','text','arrow']; // drawn on the plan only: nothing to stand on a stage
  const NEAR=['Inputs','Monitors','PA','Lighting','Video & drapes','Band','Drum pieces','Staging'];
  const goes=it=>{const d=A.TYPES[it.t];return !!d&&!A.isLight(it)&&!A.isRig(it)&&d.shape!=='tower'&&!NOTES.includes(d.shape);};
  const isNote=it=>!!A.TYPES[it.t]&&NOTES.includes(A.TYPES[it.t].shape);
  const mic=it=>{const s=it.stand||'';return /Clip|Inside|port/.test(s)?'clip':/Headset/.test(s)?'head':s==='Handheld'?'hand':/boom/i.test(s)?'boom':'straight';};
  const halfW=it=>{const a=it.rot*R;return Math.abs(Math.cos(a))*it.w/2+Math.abs(Math.sin(a))*it.h/2;};
  /* How far from the middle the gear on and beside the stage reaches, so StageQ's front view is wide enough to show it. Side screens stand further out than anything else. */
  function reach(){const b=A.SB(),cx=(b.x0+b.x1)/2,front=A.audTop()+1,half=b.w/2;let m=half;for(const it of A.plot().items){if(!goes(it)||!NEAR.includes(A.catOf(it))||it.y>front||it.y<b.y0-1)continue;m=Math.max(m,Math.min(Math.abs(it.x-cx)+halfW(it)+.1,half+(['ledwall','screen'].includes(A.TYPES[it.t].shape)?half+4:4)));}return m;}
  function make(){A.calcHeights();const P=A.plot(),b=A.SB(),H=A.stageH(),cx=(b.x0+b.x1)/2,K=P.look||{},e=P.env,s=P.stage,out=P.venue==='outdoor';
    const pt=p=>[r2(p.x-cx),r2(p.y-b.y0)],poly=L=>L.map(pt);
    const items=[];for(const it of P.items){if(!goes(it))continue;const d=A.TYPES[it.t],q=A.zOf(it),kind=A.kindOf(it)==='kick'?'kick':d.shape;
      const o={id:String(it.id),kind,name:String(it.label||d.name),type:String(d.name),group:String(A.catOf(it)),x:r2(it.x-cx),y:r2(q.z0-H),z:r2(it.y-b.y0),w:r2(it.w),d:r2(it.h),h:r2(Math.max(.01,q.z1-q.z0)),rot:r2(it.rot||0),color:it.color||d.color};
      if(A.isHung(it))o.hung=true;
      if(['mic','pmic','wmic'].includes(kind))o.stand=kind==='pmic'?'straight':mic(it);
      if(kind==='stairs'||kind==='ramp'){const h=A.HZ().get(it.id)||{};o.up=!(h.top<h.bot);} // up: the high end is the back of it
      if(kind==='stairs'){o.count=Math.max(1,it.count||3);if(it.rails)o.rails=String(it.rails);}
      if(kind==='pews'||kind==='seats'){const gap=it.gap||.9,n=Math.max(1,Math.floor((it.h+gap*.45)/gap)),ph=Math.min(.45,gap*.55);o.gap=r2(gap);o.flip=!!A.seatFlip(it);
        o.rows=Array.from({length:n},(_,i)=>{const w=A.toPlan(it,0,-it.h/2+i*gap+ph/2);return r2(A.walkZ(w.x,w.y)-q.z0);});} // each row's floor, for a raked room
      items.push(o);}
    const steps=[];if(s.steps>0)for(let i=0;i<s.steps;i++){const r=A.stepRect(i),ex=i===0&&s.pts?Math.min(b.h/2,3):0;
      steps.push({pts:poly(s.stepWrap?A.offsetPoly(A.stagePoly(),(i+1)*s.stepD):[{x:r.x,y:r.y-ex},{x:r.x+r.w,y:r.y-ex},{x:r.x+r.w,y:r.y+r.h},{x:r.x,y:r.y+r.h}]),y:r2(A.stepZ(i)-H)});}
    const col=(o,k,v)=>{if(v)o[k]=v;return o;};
    const deck=col(col({pts:poly(A.stagePoly()),h:r2(H),steps},'color',K.deck),'stepColor',K.step);
    const room=col(col(col(col({pts:poly(A.roomPoly()),top:r2(A.ceilH()-H),walls:!out&&!!e.walls,outdoor:out,canopy:out&&!!e.canopy,rake:r2(+e.rake||0),rakeFrom:r2(A.audTop()+.5-b.y0)},'wall',K.wall),'back',K.back||K.wall),'floor',K.aud),'ground',K.ground);
    return {version:1,from:'MSP StageM',name:String(P.name||''),deck,room,items};}
  const count=()=>A.plot().items.filter(goes).length,notes=()=>A.plot().items.filter(isNote).length;
  return {make,reach,count,notes};
}
