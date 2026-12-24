/* MSP StageQ link (lights and trusses; stageq-set.js adds the rest of the stage). StageQ saves and loads its rig (patch, stage, trusses) as a "lighting template" (.stageqlx, or .stageqlights before StageQ 1.13.1).
   This reads one (or a whole .stageq show) and writes one back with the lights where they are in the plot.
   Everything StageQ knows about a light that StageM does not is carried through untouched.
   StageQ measures: x from the middle of the stage, height from the stage floor, depth from the back of the stage. */
function makeStageQ(A){
  const R=Math.PI/180,clamp=A.clamp,r4=v=>Math.round(v*1e4)/1e4,r2=v=>Math.round(v*100)/100,copy=v=>JSON.parse(JSON.stringify(v));
  // no prototype: a damaged file can name a shape "constructor"
  const COUNT={__proto__:null,dimmer:1,rgb:3,rgbw:4,drgb:4,drgbw:5,drgbws:6,rgbwauv:6,mover:8,czgor7:7};
  const TO={par:'par',ellip:'spot',fres:'par',wash:'moverwash',mspot:'mover',lbeam:'moverbeam',lbar:'bar',uplight:'par',blinder:'blinder',strobe:'strobe',follow:'spot'};
  const FROM={__proto__:null,par:'par',moverwash:'wash',bar:'lbar',pixel:'lbar',blinder:'blinder',strobe:'strobe',spot:'ellip',mover:'mspot',scanner:'mspot',gobo:'ellip',beam:'lbeam',moverbeam:'lbeam'};
  const HALF={__proto__:null,par:.22,moverwash:.2,bar:.3,pixel:.16,blinder:.5,strobe:.55,spot:.1,mover:.1,scanner:.09,gobo:.13,beam:.03,moverbeam:.025};
  const DROP=.32; // how far below a truss StageQ draws the lights hung on it
  const channels=f=>COUNT[f.profile]||(Array.isArray(f.channels)&&f.channels.length)||1;
  const sizeOf=s=>Object.assign({w:12,d:8,h:6},(s&&s.size)||{}),floorOf=s=>s&&s.floor!=null?s.floor:.86;
  const moves=f=>f.profile==='mover'||(f.channels||[]).some(c=>/^(pan|tilt)$/i.test(String(c).trim()))||['moverwash','mover','scanner','moverbeam'].includes(f.stage&&f.stage.shape);
  const high=(y,st)=>clamp((floorOf(st)-y)/floorOf(st),0,1)*sizeOf(st).h;
  // these four follow StageQ's own rules for where a truss, and a light on it, sits
  function depthAt(t,X,st){const S=sizeOf(st),cx=(t.x-.5)*S.w,cz=t.z*S.d;if(t.type==='circle'){const r=(t.len||4)/2,d=X-cx;return Math.abs(d)>r?null:cz+Math.sqrt(r*r-d*d);}if(t.type==='tower')return Math.abs(X-cx)<.4?cz:null;
    const a=(t.rot||0)*R,h=(t.len||0)/2,x0=cx-Math.cos(a)*h,x1=cx+Math.cos(a)*h,z0=cz-Math.sin(a)*h,z1=cz+Math.sin(a)*h;if(X<Math.min(x0,x1)-.3||X>Math.max(x0,x1)+.3)return null;return Math.abs(x1-x0)<.05?cz:z0+(X-x0)/(x1-x0)*(z1-z0);}
  const onFloor=(s,st)=>s.y>floorOf(st)+.002;
  const mountOf=(s,st)=>onFloor(s,st)?'floor':s.mount||(high(s.y,st)/sizeOf(st).h>.3?'hang':'floor');
  function place(f,st){const s=f.stage,S=sizeOf(st),X=(s.x-.5)*S.w,fl=floorOf(st);const t=s.truss&&(st.trusses||[]).find(q=>q.id===s.truss);if(t){const z=depthAt(t,X,st);if(z!=null)return t.type==='tower'?{X,Y:high(s.y,st),Z:z+.25}:{X,Y:Math.max(.2,high(t.y,st)-DROP),Z:z,truss:t};}
    const Z=onFloor(s,st)?Math.min(1,(s.y-fl)/(1-fl)):s.z!=null?s.z:mountOf(s,st)==='hang'?.45:.2;return {X,Y:high(s.y,st),Z:Z*S.d};}
  const lean=(s,up)=>{const a=(+s.angle||0)*R,p=(+s.pitch||0)*R;return [Math.sin(a)*Math.cos(p),up*Math.cos(a)*Math.cos(p),Math.sin(p)];};

  // a light that can be placed and counted; without a stage it is only patched so far, which is fine
  const whole=f=>(f.channels==null||Array.isArray(f.channels))&&(f.stage==null||(typeof f.stage==='object'&&Number.isFinite(+f.stage.x)&&Number.isFinite(+f.stage.y)));
  function read(data){if(!data||typeof data!=='object'||!Array.isArray(data.fixtures)||!(data.format==='stageq-lighting'||data.format==='msp-show'))throw new Error('That file is not from MSP StageQ. Use a lighting template (.stageqlx or .stageqlights) or a show (.stageq).');
    const all=data.fixtures.filter(f=>f&&typeof f==='object'&&f.id!=null),fixtures=all.filter(whole).map(copy),bad=all.length-fixtures.length;if(!all.length)throw new Error('That StageQ file has no lights in its patch yet.');if(!fixtures.length)throw new Error('The lights in that StageQ file are damaged, so it can’t be read.');const st=copy(data.stage&&typeof data.stage==='object'?data.stage:{});delete st.set;st.trusses=Array.isArray(st.trusses)?st.trusses.filter(t=>t&&t.id!=null):[];if(st.size){const z={};for(const k of ['w','d','h'])if(st.size[k]>0&&st.size[k]<1e4)z[k]=+st.size[k];st.size=z;}return {fixtures,stage:st,bad,name:String(data.name||'')};}
  const sqKey=it=>it.sq||((A.isLight(it)?'fx-sm-':'tr-sm-')+it.id); // the id a light made here gets when it goes to StageQ

  /* StageQ -> plot. The plot must already have its stage size. Lights already in the plot keep the position they have here. */
  function bring(src){const P=A.plot(),b=A.SB(),H=A.stageH(),cx=(b.x0+b.x1)/2,st=src.stage,have=new Map(P.items.map(i=>[sqKey(i),i]));const n={add:0,upd:0,truss:0,skip:0};
    for(const t of st.trusses){const id=String(t.id);if(have.has(id)){have.get(id).sq=id;continue;}if(!['box','tri','pipe','tower'].includes(t.type)){n.skip++;continue;}
      const S=sizeOf(st),x=r2(cx+(t.x-.5)*S.w),y=r2(b.y0+t.z*S.d),under=t.under&&st.trusses.find(q=>q.id===t.under);
      if(t.type==='tower')P.items.push(A.mk('tower',x,y,{sq:id,tall:r2(under?high(under.y,st)+(under.size||.3)/2:+t.h||4)}));
      else{const sz=+t.size||.3;P.items.push(A.mk(t.type==='pipe'?'pipe':'truss',x,y,{sq:id,w:+t.len||4,h:sz,tall:sz,rot:+t.rot||0,z:r2(H+high(t.y,st)-sz/2)}));}n.truss++;}
    const wait=src.fixtures.filter(f=>!f.stage).length;let k=0;
    for(const f of src.fixtures){const id=String(f.id),patch={label:String(f.name||'Light'),uni:clamp(Math.floor(+f.universe)||1,1,16),addr:clamp(Math.floor(+f.address)||1,1,512),dmx:channels(f)};const old=have.get(id);if(old){Object.assign(old,patch,{sq:id});n.upd++;continue;}
      const s=f.stage||{x:(++k)/(wait+1),y:.14,shape:moves(f)?'mover':'par'},q=place({stage:s},st),fl=mountOf(s,st)==='floor'&&q.Y<.1,type=FROM[s.shape]||'par';
      const it=A.mk(type,r2(cx+q.X),r2(b.y0+q.Z),Object.assign({sq:id,mount:fl?'Floor':'Truss',beam:r2(clamp(f.beamDeg||(HALF[s.shape]||.22)*2/R,1,160)*(+s.beam||1))},patch));if(!FROM[s.shape]&&s.shape)it.on=false;
      if(!fl){it.z=r2(H+q.Y-.12);if(q.truss){const T=P.items.find(i=>i.sq===String(q.truss.id));if(T)it.z=r2(T.z-.3);}}
      const up=mountOf(s,st)==='floor'?1:-1,d=lean(s,up);
      if(!moves(f)&&(s.angle||s.pitch||up===1)){let t=6;const z0=H+q.Y;if(d[1]<-1e-3)t=Math.min(t+30,(H-z0)/d[1]);if(d[2]<-1e-3)t=Math.min(t,-q.Z/d[2]);t=Math.max(t,.5);it.ax=r2(it.x+d[0]*t);it.ay=r2(it.y+d[2]*t);const az=z0+d[1]*t;it.az=r2(Math.max(0,az-A.floorZ(it.ax,it.ay)));}
      P.items.push(it);n.add++;}
    P.sq={name:src.name||(P.sq&&P.sq.name)||'',fixtures:src.fixtures,stage:src.stage};return n;}

  /* plot -> StageQ lighting template */
  function send(o){o=o||{};A.calcHeights();const P=A.plot(),b=A.SB(),H=A.stageH(),cx=(b.x0+b.x1)/2,old=P.sq||{fixtures:[],stage:{}},os=old.stage||{},oS=sizeOf(os),fl=floorOf(os);
    const L=P.items.filter(A.isLight),rigs=P.items.filter(i=>A.isRig(i)||A.kindOf(i)==='tower');const info={moved:0,added:0,kept:[],keptIds:[],guess:[],below:0,clash:[],wide:false};
    const pos=new Map(L.map(i=>{const p=A.lightPos(i);return [i.id,{X:p.x-cx,Y:p.z-H,Z:p.y-b.y0}];}));
    const tY=t=>(+t.z||0)+A.tallOf(t)/2-H;let mx=b.w/2,my=0;for(const p of pos.values()){mx=Math.max(mx,Math.abs(p.X)+.3);my=Math.max(my,p.Y);}for(const t of rigs)my=Math.max(my,A.kindOf(t)==='tower'?A.tallOf(t):tY(t));
    info.wide=mx>b.w/2+.01;if(A.set)mx=Math.max(mx,A.set.reach());const up5=v=>Math.ceil(v*2-1e-6)/2;const auto=[],models={};const S={w:r2(clamp(mx*2,2,60)),d:r2(clamp(b.h,2,40)),h:r2(clamp(Math.max(old.fixtures.length?oS.h:0,up5(Math.max(A.ceilH()-H,2)),up5(my/.97)),2,25))};
    const X=x=>r4((x-cx)/S.w+.5),yOf=Y=>r4(clamp(fl*(1-Y/S.h),.02,.99));
    const st=Object.assign({floor:fl},copy(os),{size:S}),had=new Map((os.trusses||[]).map(t=>[String(t.id),t]));
    // anything StageQ has that the plot does not show stays where it was, in metres
    const again=q=>{const z=copy(q);z.x=r4((q.x-.5)*oS.w/S.w+.5);if(z.z!=null)z.z=r4(q.z*oS.d/S.d);if(q.y<=fl+.002)z.y=yOf(high(q.y,os));return z;};
    const trusses=[];const tid=new Map();for(const t of rigs){const id=t.sq||'tr-sm-'+t.id;if(tid.has(id))continue;tid.set(id,t);const was=had.get(id)||{};let rot=((t.rot%180)+180)%180;if(rot>90)rot-=180;
      trusses.push(A.kindOf(t)==='tower'?Object.assign({},was,{id,type:'tower',x:X(t.x),y:fl,z:r4((t.y-b.y0)/S.d),len:0,rot:0,size:was.size||.3,h:r2(Math.max(.5,A.tallOf(t)-(A.floorZ(t.x,t.y)<H-.05?H:0)))}):Object.assign({},was,{id,type:was.type||(A.kindOf(t)==='pipe'?'pipe':'box'),x:X(t.x),y:yOf(tY(t)),z:r4((t.y-b.y0)/S.d),len:r2(t.w),rot:r2(rot),size:t.sq&&was.size?was.size:A.kindOf(t)==='pipe'?.05:.3,h:was.h||4}));}
    for(const [id,t] of had)if(!tid.has(id)&&t.type==='circle')trusses.push(again(t));
    const ids=new Set(trusses.map(t=>t.id));for(const t of trusses)if(t.under&&!ids.has(t.under))delete t.under;st.trusses=trusses;if(o.backdrop)st.backdrop=o.backdrop;const K=P.look||{};if(K.deck)st.floorTone=K.deck;if(K.back||K.wall)st.wall=K.back||K.wall;delete st.set;if(A.set)st.set=A.set.make();
    const byId=new Map(old.fixtures.map(f=>[String(f.id),f])),used=new Set(),out=new Map(),taken=[],later=[];
    for(const it of L){let f=it.sq&&byId.get(it.sq),fresh=!f||used.has(it.sq);const base=f;f=f?copy(f):null;
      if(!f){const c=Math.max(1,Math.round(it.dmx)||1);f={profile:c===1?'dimmer':c===3?'rgb':'custom',beamDeg:+it.beam||25};if(f.profile==='custom')f.channels=Array.from({length:c},(_,i)=>'Ch '+(i+1));info.guess.push(it.label||A.typeName(it));}
      const typed=f.profile!=='library'&&A.modelOf?A.modelOf(it):null;
      if(fresh){f.id='fx-sm-'+it.id;info.added++;}else{used.add(it.sq);info.moved++;}
      if(typed)models[f.id]=typed;
      f.name=it.label||f.name||A.typeName(it);f.universe=clamp(Math.floor(it.uni)||1,1,16);const n=channels(f);if(it.addr>0)taken.push([f.universe,+it.addr,+it.addr+n-1,f.name]),f.address=+it.addr;else later.push([f,n]);
      const p=pos.get(it.id),was=(base&&base.stage)||{},s=Object.assign({angle:0,beam:1,shape:TO[A.kindOf(it)]||'par'},copy(was));delete s.truss;delete s.stand;if(it.mount==='Stand')s.stand=true;s.x=X(cx+p.X);const Z=p.Z/S.d,floor=it.mount==='Floor';if(p.Y<-.15&&!floor)info.below++;
      if(floor&&p.Y<.35){s.y=r4(fl+Math.max(.02,clamp(Z,0,1))*(1-fl));s.z=r4(clamp(Z,0,1));delete s.mount;}
      else{s.y=yOf(Math.max(0,p.Y));s.z=r4(Math.max(0,Z));s.mount=floor?'floor':'hang';
        const tr=rigs.find(t=>A.kindOf(t)!=='tower'&&A.hungOn(t).includes(it));if(tr){const T=trusses.find(q=>q.id===(tr.sq||'tr-sm-'+tr.id)),z=T&&depthAt(T,p.X,st);if(T&&z!=null&&Math.abs(z-p.Z)<.12&&Math.abs(high(T.y,st)-DROP-p.Y)<.12)s.truss=T.id;}}
      if(!moves(Object.assign({},f,{stage:s}))){const e=A.beamEnd(it).d,u=floor?1:-1,d=[e[0],e[2],e[1]],pi=Math.asin(clamp(d[2],-1,1))/R,an=Math.atan2(d[0],d[1]*u)/R,ref=lean(s,u);const off=Math.acos(clamp(ref[0]*d[0]+ref[1]*d[1]+ref[2]*d[2],-1,1))/R;if(off>1.5||!base){s.angle=Math.round(an);s.pitch=Math.round(pi);}}
      f.stage=s;out.set(f.id,f);}
    const list=[];for(const f of old.fixtures){const id=String(f.id);if(used.has(id))list.push(out.get(f.id));else{const g=copy(f);if(g.stage)g.stage=again(g.stage);if(g.stage&&g.stage.truss&&!ids.has(g.stage.truss))delete g.stage.truss;list.push(g);info.keptIds.push(id);info.kept.push(String(f.name||'Light'));taken.push([clamp(Math.floor(+f.universe)||1,1,16),+f.address,+f.address+channels(f)-1,f.name]);}}
    for(const f of out.values())if(!list.includes(f))list.push(f);
    for(const [f,n] of later){let u=f.universe,a=1;for(;;){if(a+n-1>512){if(u>=16)break;u++;a=1;}const hit=taken.find(t=>t[0]===u&&a<=t[2]&&a+n-1>=t[1]);if(!hit)break;a=hit[2]+1;}f.universe=u;f.address=a;auto.push(f.id);taken.push([u,a,a+n-1,f.name]);}
    for(let i=0;i<taken.length;i++){if(taken[i][2]>512)info.clash.push(taken[i][3]);for(let j=0;j<i;j++)if(taken[i][0]===taken[j][0]&&taken[i][1]<=taken[j][2]&&taken[i][2]>=taken[j][1])info.clash.push(taken[i][3]);}
    info.free=later.length;info.total=list.length;info.trusses=trusses.length;
    return {info,data:{format:'stageq-lighting',version:1,name:P.name||'StageM lighting',app:'MSP StageM',savedAt:new Date().toISOString(),fixtures:list,stage:st,scenes:[],chases:[],effects:[],live:{},settings:{},
      // tells StageQ this is a plot, so it matches these lights to the show's own instead of replacing them, and which real lights they are
      plot:{version:1,name:P.name||'',autoAddress:auto,notHere:info.keptIds,models,notes:A.set?A.set.notes():0}}};}
  return {read,bring,send,sqKey};
}
