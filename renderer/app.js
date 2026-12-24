(function(){
"use strict";
const $=s=>document.querySelector(s);
const uid=()=>Math.random().toString(36).slice(2,10);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const r2=v=>Math.round(v*100)/100;

/* ---------- Gear catalogue (sizes in metres; front of directional gear is local "up") ---------- */
const C={mic:'#2563c9',tb:'#1c8a55',mon:'#d4661a',pa:'#a84b0c',band:'#2c3340',stage:'#7a5638',power:'#c8322b',out:'#4f7f3a',note:'#475569',gold:'#b8892f',person:'#5b6b82'};
const STANDS=['','Tall boom','Short boom','Straight stand','Desk stand','Clip','Gooseneck','Handheld','Headset','Kick port','Inside drum','DI','Wired','Wireless','Other'];
const CATS=['Inputs','Monitors','PA','Band','Drum pieces','Staging','Room & seating','Power & tech','Outdoor','Notes'];
const TYPES={};
function T(key,cat,name,shape,w,h,color,o){TYPES[key]=Object.assign({key,cat,name,shape,w,h,color,rot:0,label:name,input:false,monitor:false,dir:false,stand:''},o||{});}
T('vox','Inputs','Vocal mic','mic',.32,.32,C.mic,{input:true,label:'Vox',stand:'Tall boom'});
T('wvox','Inputs','Wireless mic','wmic',.32,.32,C.mic,{input:true,label:'Wireless',stand:'Handheld'});
T('inst','Inputs','Instrument mic','mic',.26,.26,C.mic,{input:true,label:'Inst mic',stand:'Short boom'});
T('clip','Inputs','Clip-on mic','mic',.2,.2,C.mic,{input:true,label:'Clip mic',stand:'Clip'});
T('podium','Inputs','Podium mic','pmic',.3,.3,C.mic,{input:true,label:'Podium',stand:'Gooseneck'});
T('headset','Inputs','Headset / lav','wmic',.28,.28,C.mic,{input:true,label:'Headset',stand:'Headset'});
T('choir','Inputs','Choir / area mic','mic',.3,.3,C.mic,{input:true,label:'Choir',stand:'Tall boom'});
T('amb','Inputs','Crowd mic','mic',.3,.3,C.mic,{input:true,label:'Crowd',stand:'Tall boom'});
T('tb','Inputs','Talkback mic','mic',.3,.3,C.tb,{input:true,label:'Talkback',stand:'Short boom'});
T('di','Inputs','DI box','di',.3,.22,C.mic,{input:true,label:'DI',stand:'DI'});
T('sdi','Inputs','Stereo DI','sdi',.42,.22,C.mic,{input:true,label:'Stereo DI',stand:'DI',stereo:true});
T('playback','Inputs','Playback / laptop','laptop',.4,.3,C.mic,{input:true,label:'Playback',stand:'DI',stereo:true});
T('snake','Inputs','Stage box','snake',.5,.26,'#3b4350',{label:'Stage box'});
T('wedge','Monitors','Wedge','wedge',.8,.5,C.mon,{monitor:true,dir:true,label:'Wedge'});
T('iem','Monitors','IEM pack','iem',.22,.3,C.mon,{monitor:true,label:'IEM'});
T('sidefill','Monitors','Side fill','spk',.6,.6,C.mon,{monitor:true,dir:true,label:'Side fill',rot:90});
T('drumfill','Monitors','Drum fill','spk',.6,.6,C.mon,{monitor:true,dir:true,label:'Drum fill',rot:-90});
T('tv','Monitors','Confidence screen','tv',1.0,.16,'#2c3340',{dir:true,label:'Confidence screen'});
T('main','PA','Main (ground)','spk',.6,.5,C.pa,{dir:true,label:'Main',rot:180});
T('flown','PA','Main (flown)','flown',.6,.5,C.pa,{dir:true,label:'Main (flown)',rot:180});
T('sub','PA','Subwoofer','sub',.7,.7,C.pa,{dir:true,label:'Sub',rot:180});
T('ffill','PA','Front fill','spk',.35,.25,C.pa,{dir:true,label:'Front fill',rot:180});
T('delay','PA','Delay tower','flown',.8,.8,C.pa,{dir:true,label:'Delay',rot:180});
T('kit','Band','Drum kit','kit',2.2,1.8,C.band,{label:'Drums'});
T('keys','Band','Keyboard','keys',1.3,.4,C.band,{label:'Keys'});
T('piano','Band','Grand piano','piano',1.5,1.9,C.band,{label:'Piano'});
T('organ','Band','Organ','keys',1.4,.7,'#5a3e30',{label:'Organ'});
T('bassamp','Band','Bass amp','amp',.6,.45,C.band,{dir:true,label:'Bass amp',rot:180});
T('gtramp','Band','Guitar amp','amp',.6,.35,C.band,{dir:true,label:'Guitar amp',rot:180});
T('perc','Band','Congas / perc','perc',.9,.6,C.band,{label:'Perc'});
T('vocalist','Band','Vocalist','person',.55,.55,C.mic,{dir:true,label:'Vocalist',rot:180});
T('musician','Band','Musician','person',.55,.55,C.person,{dir:true,label:'Musician',rot:180});
T('kick','Drum pieces','Kick','drum',.6,.6,'#2a2f3a',{label:'Kick'});
T('snare','Drum pieces','Snare','drum',.38,.38,'#ece7dc',{label:'Snare'});
T('rtom','Drum pieces','Rack tom','drum',.32,.32,'#1d2433',{label:'Tom'});
T('ftom','Drum pieces','Floor tom','drum',.46,.46,'#2b3e66',{label:'Floor tom'});
T('hh','Drum pieces','Hi-hat','hh',.38,.38,C.gold,{label:'HH'});
T('cym','Drum pieces','Cymbal','cym',.5,.5,C.gold,{label:'Crash'});
T('china','Drum pieces','China','cym',.5,.5,C.gold,{label:'China'});
T('throne','Drum pieces','Throne','throne',.34,.34,'#8a93a3',{label:'Throne',noLabel:true});
T('riser','Staging','Riser','riser',2.4,2.4,'#e8dccd',{label:'Riser'});
T('pulpit','Staging','Pulpit','pulpit',1.2,.7,'#5a3e30',{label:'Pulpit'});
T('lectern','Staging','Lectern','pulpit',.6,.4,'#5a3e30',{label:'Lectern'});
T('chair','Staging','Chair','chair',.45,.45,'#a88f74',{label:'Chair',noLabel:true});
T('mstand','Staging','Music stand','mstand',.5,.25,'#5b6470',{label:'Music stand',noLabel:true});
T('table','Staging','Table','table',1.8,.75,'#cdb9a3',{label:'Table'});
T('deck','Room & seating','Stage section','deck',2,2,'#e7ebf0',{label:'Stage section',noLabel:true,back:true});
T('stairs','Room & seating','Steps','stairs',1.5,1.05,'#e2e6ec',{label:'Steps',count:3,back:true});
T('ramp','Room & seating','Ramp','ramp',1,3,'#e2e6ec',{label:'Ramp',back:true});
T('rail','Room & seating','Handrail','rail',2,.06,'#8a93a3',{label:'Handrail',noLabel:true});
T('pews','Room & seating','Pew block','pews',4,4.5,'#8a5a3c',{label:'Pews',gap:.9,back:true});
T('seats','Room & seating','Rows of chairs','seats',4,3.6,'#a88f74',{label:'Seating',gap:.9,back:true});
T('wall','Room & seating','Wall','wall',3,.15,'#1d2433',{label:'Wall',noLabel:true});
T('door','Room & seating','Door','door',.9,.15,'#1d2433',{label:'Door'});
T('window','Room & seating','Window','window',1.5,.15,'#1d2433',{label:'Window',noLabel:true});
T('column','Room & seating','Column / pillar','column',.4,.4,'#4a5160',{label:'Column',noLabel:true});
T('power','Power & tech','Power drop','power',.34,.34,C.power,{label:'Power'});
T('strip','Power & tech','Power strip','strip',.6,.1,C.power,{label:'Strip',noLabel:true});
T('distro','Power & tech','Distro','distro',.6,.4,C.power,{label:'Distro'});
T('foh','Power & tech','FOH position','foh',2.4,1.5,'#3b4350',{label:'FOH'});
T('camera','Power & tech','Camera','camera',.5,.35,'#3b4350',{dir:true,label:'Camera'});
T('generator','Outdoor','Generator','gen',1.6,.9,'#5b6470',{label:'Generator'});
T('post','Outdoor','Canopy leg / truss','post',.3,.3,'#3b4350',{label:'Leg',noLabel:true});
T('barricade','Outdoor','Barricade','barricade',2,.25,'#7b8692',{label:'Barricade',noLabel:true});
T('tent','Outdoor','Tent / gazebo','tent',3,3,C.out,{label:'Tent'});
T('tree','Outdoor','Tree','tree',3,3,'#4f7f3a',{label:'Tree',noLabel:true});
T('grass','Outdoor','Grass area','area',6,4,'#bcd9a0',{label:'Grass',back:true});
T('paved','Outdoor','Paved area','area',6,4,'#c9ccd1',{label:'Paved',back:true});
T('fence','Outdoor','Fence','fence',4,.1,'#5b6470',{label:'Fence',noLabel:true});
T('cramp','Outdoor','Cable ramp','cramp',1,.4,'#c9a227',{label:'Cable ramp'});
T('text','Notes','Text label','text',1.2,.3,'#1d2433',{label:'Label'});
T('zone','Notes','Area / zone','zone',2,1.5,'#2563c9',{label:'Area'});
T('arrow','Notes','Arrow','arrow',.2,1.2,'#475569',{label:'',noLabel:true});
/* ---------- Lighting, rigging, video and extra scenery ---------- */
C.lx='#5a4a00';C.rig='#4b515a';
const LT=(key,name,shape,w,h,o)=>T(key,'Lighting',name,shape,w,h,C.lx,Object.assign({light:true,back:false,tall:.35,z:4,mount:'Truss',gel:'#fff1d6',beam:25,dmx:1,watts:0},o));
LT('par','LED par','lpar',.3,.3,{dmx:7,watts:120,beam:25,gel:'#2f6bff'});
LT('ellip','Profile / Leko','lellip',.28,.6,{dmx:1,watts:575,beam:26});
LT('fres','Fresnel','lfres',.32,.4,{dmx:1,watts:650,beam:40,gel:'#ffe2b0'});
LT('wash','Moving wash','lmove',.38,.38,{dmx:16,watts:350,beam:28,gel:'#8a3ffc'});
LT('mspot','Moving spot','lmove',.4,.4,{dmx:18,watts:400,beam:14});
LT('lbeam','Moving beam','lmove',.36,.36,{dmx:16,watts:300,beam:4});
LT('lbar','LED bar','lbar',1,.12,{dmx:12,watts:120,beam:35,linear:true,gel:'#1fae5a'});
LT('uplight','Uplight','lpar',.24,.24,{dmx:7,watts:60,beam:45,mount:'Floor',gel:'#d4a800',z:3});
LT('blinder','Audience blinder','lblind',.6,.3,{dmx:2,watts:1300,beam:70,gel:'#ffdca0'});
LT('strobe','Strobe','lbar',.45,.2,{dmx:4,watts:700,beam:90,linear:true,gel:'#ffffff'});
LT('follow','Follow spot','lellip',.35,1,{dmx:0,watts:1200,beam:8,mount:'Stand',z:1.6,gel:'#ffffff'});
T('truss','Lighting','Truss','truss',4,.3,C.rig,{hang:true,rig:true,z:4.5,tall:.3,label:'Truss'});
T('pipe','Lighting','Lighting bar','pipe',4,.06,C.rig,{hang:true,rig:true,z:4,tall:.06,label:'Bar'});
T('tower','Lighting','Truss tower','tower',.4,.4,C.rig,{tall:4.5,label:'Tower',noLabel:true});
T('lstand','Lighting','Light stand (T-bar)','lstand',1.2,.8,C.rig,{hang:false,tall:3,label:'Light stand',noLabel:true});
T('hazer','Lighting','Hazer / fogger','hazer',.45,.3,'#5b6470',{tall:.35,label:'Hazer'});
T('ldesk','Lighting','Lighting desk','ldesk',1,.6,'#3b4350',{tall:1,label:'LX desk'});
T('dimmer','Lighting','Dimmer / LX distro','distro',.6,.5,C.power,{tall:.9,label:'Dimmers'});
T('ledwall','Video & drapes','LED wall','ledwall',4,.15,'#20242b',{tall:2.25,label:'LED wall',dir:true,rot:180});
T('screen','Video & drapes','Projection screen','screen',3,.1,'#dfe4ea',{hang:true,z:2.2,tall:1.7,label:'Screen',dir:true,rot:180});
T('projector','Video & drapes','Projector','projector',.45,.4,'#3b4350',{hang:true,z:3.5,tall:.2,label:'Projector',dir:true});
T('drape','Video & drapes','Drape / backdrop','drape',4,.15,'#23262c',{tall:3.5,label:'Backdrop'});
T('banner','Video & drapes','Banner','banner',1,.08,'#3f7300',{tall:2,label:'Banner'});
T('block','Space','Box (any size)','block',1,1,'#b9b3a6',{tall:.5,label:'Box',back:true});
T('round','Space','Round / cylinder','round',1.2,1.2,'#b9b3a6',{tall:.5,label:'Round',back:true});
T('balcony','Space','Balcony','balcony',8,3,'#b7ad9c',{hang:true,z:3,tall:.3,label:'Balcony'});
T('building','Outdoor','Building','building',6,4,'#a89a86',{tall:3.5,label:'Building'});
T('vehicle','Outdoor','Truck / van','vehicle',2.2,6,'#7b8692',{tall:2.6,label:'Truck'});
T('hedge','Outdoor','Hedge','hedge',4,.6,'#3f6b35',{tall:1.2,label:'Hedge',noLabel:true});
T('water','Outdoor','Water','water',5,3,'#8fc3dd',{label:'Water',back:true,tall:.02});
T('lamp','Outdoor','Lamp post','lamp',.35,.35,'#4a5160',{tall:4,label:'Lamp',noLabel:true});
const TALLS={vox:1.6,wvox:1.6,inst:.6,clip:.75,podium:1.25,headset:1.6,choir:1.9,amb:1.8,tb:1.1,di:.08,sdi:.08,playback:.25,snake:.2,wedge:.38,iem:.15,sidefill:1.4,drumfill:1.1,tv:1.3,main:1.7,flown:1.2,sub:.75,ffill:.3,delay:4,kit:1.4,keys:.95,piano:1,organ:1.15,bassamp:1,gtramp:.6,perc:.9,vocalist:1.72,musician:1.72,kick:.6,snare:.7,rtom:.85,ftom:.65,hh:.9,cym:1.25,china:1.3,throne:.5,riser:.2,pulpit:1.15,lectern:1.15,chair:.85,mstand:1.2,table:.75,rail:.95,pews:.9,seats:.85,wall:2.5,door:2.05,window:1.2,column:4,power:.15,strip:.06,distro:.6,foh:1.1,camera:1.5,generator:1.1,post:3.2,barricade:1.15,tent:2.8,tree:4,grass:.01,paved:.01,fence:1.2,cramp:.06,text:.01,zone:.01,arrow:.01};
for(const k in TALLS)TYPES[k].tall=TALLS[k];
Object.assign(TYPES.flown,{hang:true,z:3});TYPES.window.lift=1;
CATS.splice(CATS.indexOf('Band'),0,'Lighting','Video & drapes');CATS.splice(CATS.indexOf('Room & seating')+1,0,'Space');
const GELS=['#fff1d6','#ffffff','#ffdca0','#ffb84d','#d4a800','#ff7a1a','#e3242b','#ff4fa3','#c03bff','#8a3ffc','#2f6bff','#21b8ff','#19d3c5','#1fae5a','#3f7300'];
/* lighting and scenery symbols, seen from above */
function lxShape(it,def,W,H,c,m){const g=def.light?(it.on===false?'#8a93a3':gel(it)):'';const ring=`stroke="#1d2433" stroke-width="${m*.06}"`;
  switch(def.shape){
    case 'lpar':return `<circle r="${m/2}" fill="${c}"/><circle r="${m*.33}" fill="${g}" ${ring}/>${tri(m,m*.13,c)}`;
    case 'lfres':return `<rect x="${-W/2}" y="${-H*.3}" width="${W}" height="${H*.8}" rx="${m*.12}" fill="${c}"/><path d="M${-W/2},${-H*.3} L${-W*.35},${-H/2} H${W*.35} L${W/2},${-H*.3} Z" fill="${g}" ${ring}/>`;
    case 'lellip':return `<path d="M${-W*.28},${-H/2} H${W*.28} V0 L${W/2},${H*.12} V${H*.4} Q0,${H*.62} ${-W/2},${H*.4} V${H*.12} L${-W*.28},0 Z" fill="${c}"/><rect x="${-W*.28}" y="${-H/2}" width="${W*.56}" height="${H*.16}" fill="${g}" ${ring}/>`;
    case 'lmove':return `<rect x="${-W/2}" y="${-H*.12}" width="${W}" height="${H*.24}" rx="3" fill="#1d2433"/><circle r="${m*.4}" fill="${c}" stroke="#fff" stroke-width="${m*.03}"/><circle r="${m*.25}" fill="${g}" ${ring}/>${tri(m*.8,m*.13,c)}`;
    case 'lbar':{let d='';const n=Math.max(2,Math.round(W/12));for(let i=0;i<n;i++)d+=`<circle cx="${-W/2+W*(i+.5)/n}" cy="0" r="${Math.min(H*.36,W/n*.4)}" fill="${g}"/>`;return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" rx="2" fill="${c}"/>${d}`;}
    case 'lblind':return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" rx="3" fill="${c}"/><circle cx="${-W*.25}" r="${H*.36}" fill="${g}"/><circle cx="${W*.25}" r="${H*.36}" fill="${g}"/>${tri(H,m*.14,c)}`;
    case 'truss':{let d='';const n=Math.max(2,Math.round(W/H));for(let i=0;i<n;i++){const a=-W/2+W*i/n,b=-W/2+W*(i+1)/n;d+=i%2?`M${a},${H/2}L${b},${-H/2}`:`M${a},${-H/2}L${b},${H/2}`;}return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" fill="#fff" fill-opacity=".35" stroke="${c}" stroke-width="4"/><path d="${d}" stroke="${c}" stroke-width="2" fill="none"/>`;}
    case 'pipe':return `<rect x="${-W/2}" y="${-Math.max(H,14)/2}" width="${W}" height="${Math.max(H,14)}" fill="transparent"/><rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" rx="3" fill="${c}"/>`;
    case 'tower':return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" fill="#fff" fill-opacity=".5" stroke="${c}" stroke-width="4"/><path d="M${-W/2},${-H/2}L${W/2},${H/2}M${W/2},${-H/2}L${-W/2},${H/2}" stroke="${c}" stroke-width="2.5"/>`;
    case 'lstand':return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" fill="transparent"/><path d="M0,0L${-H*.4},${H/2}M0,0L${H*.4},${H/2}M0,0V${-H/2}" stroke="${c}" stroke-width="3"/><line x1="${-W/2}" x2="${W/2}" y1="0" y2="0" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`;
    case 'hazer':return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" rx="3" fill="${c}"/><circle cx="${-W*.2}" r="${H*.22}" fill="#fff" opacity=".8"/><circle r="${H*.3}" fill="#fff" opacity=".6"/><circle cx="${W*.22}" r="${H*.18}" fill="#fff" opacity=".8"/>`;
    case 'ldesk':{let d='';for(let i=0;i<7;i++)d+=`<line x1="${-W*.36+W*.12*i}" x2="${-W*.36+W*.12*i}" y1="${-H*.05}" y2="${H*.3}" stroke="#fff" stroke-width="2" opacity=".7"/>`;return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" rx="4" fill="${c}"/><rect x="${-W*.4}" y="${-H*.38}" width="${W*.8}" height="${H*.22}" fill="#d4a800"/>${d}`;}
    case 'ledwall':return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" fill="${c}"/><rect x="${-W/2}" y="${-H/2}" width="${W}" height="${Math.max(H*.35,4)}" fill="#d4a800"/>`;
    case 'screen':return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" fill="${c}" stroke="#1d2433" stroke-width="2" stroke-dasharray="10 6"/>`;
    case 'projector':return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" rx="4" fill="${c}"/><circle cy="${-H*.3}" r="${m*.16}" fill="#cfe6ff"/>${tri(H,m*.14,c)}`;
    case 'drape':{let d=`M${-W/2},0`;const n=Math.max(4,Math.round(W/16));for(let i=0;i<n;i++)d+=`q${W/n/2},${i%2?H:-H} ${W/n},0`;return `<rect x="${-W/2}" y="${-H/2-4}" width="${W}" height="${H+8}" fill="transparent"/><path d="${d}" fill="none" stroke="${c}" stroke-width="5"/>`;}
    case 'banner':return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" fill="${c}"/>`;
    case 'block':return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" fill="${c}" stroke="#4a5364" stroke-width="3"/>`;
    case 'round':return `<ellipse rx="${W/2}" ry="${H/2}" fill="${c}" stroke="#4a5364" stroke-width="3"/>`;
    case 'balcony':return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" fill="${c}" fill-opacity=".25" stroke="#4a5364" stroke-width="4" stroke-dasharray="16 8"/>`;
    case 'building':return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" fill="${c}" stroke="#4a4238" stroke-width="6"/><path d="M${-W/2},0H${W/2}" stroke="#4a4238" stroke-width="3" opacity=".5"/>`;
    case 'vehicle':return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H*.24}" rx="${m*.12}" fill="#3b4350"/><rect x="${-W*.42}" y="${-H*.44}" width="${W*.84}" height="${H*.07}" fill="#cfe6ff"/><rect x="${-W/2}" y="${-H*.24}" width="${W}" height="${H*.74}" rx="4" fill="${c}"/>`;
    case 'hedge':return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" rx="${m*.4}" fill="${c}" fill-opacity=".75" stroke="${c}" stroke-width="3"/>`;
    case 'water':return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" rx="${m*.35}" fill="${c}" stroke="#4f8fae" stroke-width="3"/>`;
    case 'lamp':return `<circle r="${m/2}" fill="#ffe9a8" stroke="${c}" stroke-width="3"/><circle r="${m*.18}" fill="${c}"/>`;
  }return null;}

const SWATCHES=['','#dfe4ea','#c9d0d9','#b3bcc8','#2563c9','#1c8a55','#d4661a','#a84b0c','#c8322b','#7a5638','#2c3340','#5b6b82','#8a5cc2','#c9a227','#4f7f3a'];

/* ---------- Drawing ---------- */
function tri(H,s,c){return `<path d="M${-s},${-H/2-2} L0,${-H/2-2-s*1.3} L${s},${-H/2-2} Z" fill="${c}"/>`;}
function shapeSVG(it,def){
  const W=it.w*100,H=it.h*100,c=it.color||def.color,m=Math.min(W,H);
  const lx=lxShape(it,def,W,H,c,m);if(lx)return lx;
  switch(def.shape){
    case 'mic':{const r=m/2;return `<circle r="${r}" fill="${c}" stroke="#fff" stroke-width="${r*.14}"/>`;}
    case 'wmic':{const r=m/2;return `<circle r="${r*1.0}" fill="none" stroke="${c}" stroke-width="${r*.12}" stroke-dasharray="${r*.3} ${r*.2}"/><circle r="${r*.78}" fill="${c}"/>`;}
    case 'pmic':{const r=m/2;return `<rect x="${-r}" y="${-r}" width="${2*r}" height="${2*r}" rx="${r*.25}" fill="none" stroke="${c}" stroke-width="${r*.14}"/><circle r="${r*.72}" fill="${c}"/>`;}
    case 'di':return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" rx="${m*.15}" fill="${c}"/>`;
    case 'sdi':return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" rx="${m*.15}" fill="${c}"/><line x1="0" y1="${-H/2+3}" x2="0" y2="${H/2-3}" stroke="#fff" stroke-width="2" opacity=".6"/>`;
    case 'laptop':return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H*.62}" rx="3" fill="${c}"/><rect x="${-W/2-2}" y="${H*.12}" width="${W+4}" height="${H*.38}" rx="3" fill="#8a93a3"/>`;
    case 'snake':{let d='';for(let i=0;i<4;i++)d+=`<circle cx="${-W/2+W*(i+.5)/4}" cy="0" r="${H*.16}" fill="#fff" opacity=".7"/>`;return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" rx="3" fill="${c}"/>${d}`;}
    case 'wedge':return `<path d="M${-W/2},${H/2} L${W/2},${H/2} L${W*.32},${-H/2} L${-W*.32},${-H/2} Z" fill="${c}"/><line x1="${-W*.26}" y1="${-H/2+H*.2}" x2="${W*.26}" y2="${-H/2+H*.2}" stroke="#fff" stroke-width="${H*.07}" opacity=".75"/>${tri(H,m*.12,c)}`;
    case 'iem':return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" rx="4" fill="${c}"/><line x1="${W*.25}" y1="${-H/2}" x2="${W*.25}" y2="${-H/2-H*.35}" stroke="${c}" stroke-width="3"/>`;
    case 'spk':return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" rx="3" fill="${c}"/><line x1="${-W/2+W*.12}" y1="${-H/2+H*.16}" x2="${W/2-W*.12}" y2="${-H/2+H*.16}" stroke="#fff" stroke-width="${H*.07}" opacity=".7"/>${tri(H,m*.12,c)}`;
    case 'flown':return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" rx="3" fill="${c}" fill-opacity=".15" stroke="${c}" stroke-width="${m*.07}" stroke-dasharray="${m*.16} ${m*.1}"/>${tri(H,m*.12,c)}`;
    case 'sub':return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" rx="3" fill="${c}"/><circle r="${m*.3}" fill="none" stroke="#fff" stroke-width="${m*.05}" opacity=".7"/>${tri(H,m*.1,c)}`;
    case 'tv':return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" rx="2" fill="${c}"/>${tri(H,Math.max(H*.6,6),c)}`;
    case 'kit':{const k=Math.min(W/220,H/180);const P=(x,y)=>`cx="${x*k}" cy="${y*k}"`;
      const cym=(x,y,r)=>`<circle ${P(x,y)} r="${r*k}" fill="${C.gold}" fill-opacity=".18" stroke="${C.gold}" stroke-width="${2.5*k}"/>`;
      return cym(70,-72,28)+cym(-78,30,30)+`<circle ${P(0,-68)} r="${16*k}" fill="#8a93a3"/>`+
        `<circle ${P(-58,-18)} r="${23*k}" fill="#2b3e66"/><circle ${P(-18,-8)} r="${15*k}" fill="#1d2433"/><circle ${P(18,-8)} r="${15*k}" fill="#1d2433"/>`+
        `<circle ${P(0,32)} r="${30*k}" fill="${c}"/><circle ${P(48,-24)} r="${19*k}" fill="#ece7dc" stroke="#7d8693" stroke-width="${2*k}"/>`+
        cym(86,-30,20)+`<circle ${P(86,-30)} r="${13*k}" fill="none" stroke="${C.gold}" stroke-width="${2*k}"/>`;}
    case 'drum':{const r=m/2;return `<circle r="${r}" fill="${c}" stroke="#55606c" stroke-width="${r*.1}"/>`;}
    case 'hh':{const r=m/2;return `<circle r="${r}" fill="${c}" fill-opacity=".22" stroke="${c}" stroke-width="${r*.1}"/><circle r="${r*.62}" fill="none" stroke="${c}" stroke-width="${r*.08}"/><circle r="${r*.1}" fill="${c}"/>`;}
    case 'cym':{const r=m/2;return `<circle r="${r}" fill="${c}" fill-opacity=".16" stroke="${c}" stroke-width="${r*.08}"/><circle r="${r*.12}" fill="${c}"/>`;}
    case 'throne':{const r=m/2;return `<circle r="${r}" fill="${c}"/>`;}
    case 'keys':{let l='';const n=14,x0=-W/2+W*.04,ww=W*.92;for(let i=1;i<n;i++)l+=`<line x1="${x0+ww*i/n}" y1="${H*.05}" x2="${x0+ww*i/n}" y2="${H/2-H*.12}" stroke="#9aa3ae" stroke-width="1"/>`;
      return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" rx="3" fill="${c}"/><rect x="${x0}" y="${H*.05}" width="${ww}" height="${H*.33}" fill="#fff"/>${l}`;}
    case 'piano':return `<path d="M${-W/2},${-H/2} H${W/2} V${-H*.05} Q${W/2},${H/2} ${W*.05},${H/2} H${-W/2} Z" fill="${c}"/><rect x="${-W/2+W*.04}" y="${-H/2+H*.03}" width="${W*.92}" height="${H*.1}" fill="#fff"/>`;
    case 'amp':return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" rx="3" fill="${c}"/><rect x="${-W/2+W*.1}" y="${-H/2+H*.12}" width="${W*.8}" height="${H*.22}" fill="#9aa3ae" opacity=".7"/>${tri(H,m*.12,c)}`;
    case 'perc':return `<circle cx="${-W*.22}" cy="0" r="${Math.min(W*.24,H/2)}" fill="#8b5a3c" stroke="#55606c" stroke-width="2"/><circle cx="${W*.24}" cy="${H*.05}" r="${Math.min(W*.2,H*.42)}" fill="#8b5a3c" stroke="#55606c" stroke-width="2"/>`;
    case 'person':return `<ellipse rx="${W/2}" ry="${H*.3}" fill="${c}"/><circle r="${m*.22}" fill="#f1ede6" stroke="${c}" stroke-width="${m*.05}"/>${tri(H*.6,m*.1,c)}`;
    case 'riser':return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" rx="4" fill="${c}" stroke="#b39b83" stroke-width="3"/>`;
    case 'pulpit':return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" rx="4" fill="${c}"/><rect x="${-W/2+W*.08}" y="${-H/2+H*.1}" width="${W*.84}" height="${H*.18}" fill="#fff" opacity=".2"/>`;
    case 'chair':return `<rect x="${-W/2}" y="${-H/2+H*.18}" width="${W}" height="${H*.82}" rx="4" fill="${c}"/><rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H*.16}" rx="2" fill="#6e5a46"/>`;
    case 'mstand':return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H*.35}" rx="2" fill="${c}"/><line x1="0" y1="${-H/2+H*.35}" x2="0" y2="${H/2}" stroke="${c}" stroke-width="3"/>`;
    case 'table':return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" rx="3" fill="${c}" stroke="#a48c73" stroke-width="2"/>`;
    case 'power':{const r=m/2;return `<circle r="${r}" fill="${c}"/><path d="M${r*.12},${-r*.65} L${-r*.32},${r*.08} H${r*.05} L${-r*.12},${r*.65} L${r*.34},${-r*.1} H${-r*.02} Z" fill="#fff"/>`;}
    case 'strip':return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" rx="2" fill="${c}"/>`;
    case 'distro':return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" rx="3" fill="#fde8e6" stroke="${c}" stroke-width="${m*.08}"/><path d="M${m*.08},${-m*.3} L${-m*.14},${m*.04} H${m*.02} L${-m*.06},${m*.3} L${m*.16},${-m*.05} H${-m*.01} Z" fill="${c}"/>`;
    case 'foh':return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" rx="4" fill="#e3e8ee" stroke="${c}" stroke-width="3"/><rect x="${-W*.32}" y="${-H*.32}" width="${W*.64}" height="${H*.3}" rx="3" fill="${c}"/>`;
    case 'camera':return `<rect x="${-W/2}" y="${-H/2+H*.25}" width="${W}" height="${H*.75}" rx="3" fill="${c}"/><path d="M${-W*.18},${-H/2+H*.25} L${-W*.3},${-H/2} H${W*.3} L${W*.18},${-H/2+H*.25} Z" fill="${c}"/>`;
    case 'gen':return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" rx="4" fill="${c}"/><text x="0" y="0" font-size="${m*.5}" fill="#fff" font-weight="700" text-anchor="middle" dominant-baseline="central" font-family="Barlow Condensed, Arial Narrow, Arial, sans-serif">GEN</text>`;
    case 'post':return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" fill="${c}"/>`;
    case 'barricade':{let l='';const n=Math.max(2,Math.round(W/25));for(let i=1;i<n;i++)l+=`<line x1="${-W/2+W*i/n}" y1="${-H/2}" x2="${-W/2+W*i/n}" y2="${H/2}" stroke="#fff" stroke-width="2"/>`;return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" fill="${c}"/>${l}`;}
    case 'tent':return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" fill="${c}" fill-opacity=".08" stroke="${c}" stroke-width="4" stroke-dasharray="14 8"/><line x1="${-W/2}" y1="${-H/2}" x2="${W/2}" y2="${H/2}" stroke="${c}" stroke-width="1.5" opacity=".4"/><line x1="${W/2}" y1="${-H/2}" x2="${-W/2}" y2="${H/2}" stroke="${c}" stroke-width="1.5" opacity=".4"/>`;
    case 'cramp':return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" rx="3" fill="${c}"/><line x1="${-W/2+4}" y1="0" x2="${W/2-4}" y2="0" stroke="#1d2433" stroke-width="2" stroke-dasharray="8 6"/>`;
    case 'deck':return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" fill="${c}" stroke="#4a5364" stroke-width="7"/>`;
    case 'stairs':{const n=Math.max(1,it.count||3),td=H/n;let b='';for(let i=0;i<n;i++)b+=`<rect x="${-W/2}" y="${-H/2+i*td}" width="${W}" height="${td}" fill="${['#dfe4ea','#e7ebf0','#eef1f4','#f3f5f7'][i%4]}" stroke="#9aa3ae" stroke-width="2"/>`;
      const a=Math.min(W*.12,td*.7);const rl=it.rails||'',rail=x=>`<line x1="${x}" y1="${-H/2-6}" x2="${x}" y2="${H/2+6}" stroke="#5b6470" stroke-width="7" stroke-linecap="round"/>`;
      if(rl==='left'||rl==='both')b+=rail(-W/2+5);if(rl==='right'||rl==='both')b+=rail(W/2-5);
      const ax=rl==='center'?W*.22:0;if(rl==='center')b+=rail(0);
      return b+`<g transform="translate(${ax} 0)"><line x1="0" y1="${-H/2+td*.3}" x2="0" y2="${H/2-a*1.2}" stroke="#5b6470" stroke-width="3"/><path d="M${-a*.6},${H/2-a*1.4} L0,${H/2-a*.2} L${a*.6},${H/2-a*1.4} Z" fill="#5b6470"/></g>`;}
    case 'ramp':{let l='';for(let y=-H/2+20;y<H/2;y+=20)l+=`<line x1="${-W/2}" y1="${y}" x2="${W/2}" y2="${y}" stroke="#c3cad3" stroke-width="2"/>`;const a=Math.min(W*.18,30);
      return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" fill="${c}"/>${l}<line x1="${-W/2}" y1="${-H/2}" x2="${-W/2}" y2="${H/2}" stroke="#8a93a3" stroke-width="5"/><line x1="${W/2}" y1="${-H/2}" x2="${W/2}" y2="${H/2}" stroke="#8a93a3" stroke-width="5"/><line x1="0" y1="${-H/2+a}" x2="0" y2="${H/2-a*1.4}" stroke="#5b6470" stroke-width="3"/><path d="M${-a*.6},${H/2-a*1.6} L0,${H/2-a*.3} L${a*.6},${H/2-a*1.6} Z" fill="#5b6470"/>`;}
    case 'rail':return `<rect x="${-W/2}" y="${-Math.max(H,4)/2}" width="${W}" height="${Math.max(H,4)}" rx="2" fill="${c}"/>`;
    case 'pews':{const g=(it.gap||.9)*100,n=Math.max(1,Math.floor((H+g*.45)/g)),ph=Math.min(45,g*.55);let b='';
      for(let i=0;i<n;i++){const y=-H/2+i*g;b+=`<rect x="${-W/2}" y="${y}" width="${W}" height="${ph}" rx="4" fill="${c}" fill-opacity=".8"/><rect x="${-W/2}" y="${y+(seatFlip(it)?ph*.72:0)}" width="${W}" height="${ph*.28}" rx="2" fill="${c}"/>`;}return b;}
    case 'seats':{const g=(it.gap||.9)*100,rows=Math.max(1,Math.floor((H+g*.45)/g)),cols=Math.max(1,Math.floor(W/55)),sx=W/cols;let b='';
      for(let r=0;r<rows;r++)for(let k=0;k<cols;k++){const x=-W/2+k*sx+(sx-44)/2,y=-H/2+r*g;b+=`<rect x="${x}" y="${y}" width="44" height="44" rx="5" fill="${c}"/><rect x="${x}" y="${y+(seatFlip(it)?35:0)}" width="44" height="9" rx="3" fill="#6e5a46"/>`;}return b;}
    case 'wall':return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" fill="${c}"/>`;
    case 'door':{const t=Math.max(H,8);return `<rect x="${-W/2-8}" y="${-t/2}" width="8" height="${t}" fill="${c}"/><rect x="${W/2}" y="${-t/2}" width="8" height="${t}" fill="${c}"/><line x1="${-W/2}" y1="0" x2="${-W/2}" y2="${W}" stroke="${c}" stroke-width="4"/><path d="M${W/2},0 A${W} ${W} 0 0 1 ${-W/2},${W}" fill="none" stroke="${c}" stroke-width="2" stroke-dasharray="8 6"/>`;}
    case 'window':{const t=Math.max(H,8);return `<rect x="${-W/2}" y="${-t/2}" width="${W}" height="${t}" fill="#ffffff" stroke="${c}" stroke-width="3"/><line x1="${-W/2}" y1="0" x2="${W/2}" y2="0" stroke="${c}" stroke-width="2"/>`;}
    case 'column':return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" fill="${c}"/>`;
    case 'tree':{const r=m/2;let l='';for(let i=0;i<7;i++){const a=i/7*Math.PI*2;l+=`<circle cx="${Math.cos(a)*r*.55}" cy="${Math.sin(a)*r*.55}" r="${r*.48}" fill="${c}" fill-opacity=".35"/>`;}
      return `<circle r="${r}" fill="${c}" fill-opacity=".25" stroke="${c}" stroke-width="${Math.max(r*.04,3)}"/>${l}<circle r="${Math.max(r*.09,6)}" fill="#6b4a2f"/>`;}
    case 'area':return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" rx="8" fill="${c}" fill-opacity=".75"/>`;
    case 'fence':{let p='';const n=Math.max(1,Math.round(W/150));for(let i=0;i<=n;i++)p+=`<rect x="${-W/2+W*i/n-5}" y="-8" width="10" height="16" fill="${c}"/>`;return `<line x1="${-W/2}" y1="0" x2="${W/2}" y2="0" stroke="${c}" stroke-width="${Math.max(H,4)}" stroke-dasharray="18 10"/>${p}`;}
    case 'zone':return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" rx="6" fill="${c}" fill-opacity=".09" stroke="${c}" stroke-width="3" stroke-dasharray="12 8"/>`;
    case 'text':return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" fill="transparent"/>`;
    case 'arrow':{const s=Math.max(W*.9,14);return `<line x1="0" y1="${H/2}" x2="0" y2="${-H/2+s}" stroke="${c}" stroke-width="${Math.max(W*.22,4)}" stroke-linecap="round"/><path d="M${-s*.7},${-H/2+s*1.1} L0,${-H/2} L${s*.7},${-H/2+s*1.1} Z" fill="${c}"/>`;}
  }
  return `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" fill="${c}"/>`;
}
const FONT_CSS=(document.getElementById('fonts')||{}).textContent||'';
const LABEL_FONT='Barlow Condensed, Arial Narrow, Arial, sans-serif';
const MONO_FONT='IBM Plex Mono, Menlo, Consolas, monospace';
function seatFlip(it){if(!plot)return true;const b=SB();return toLocal(it,(b.x0+b.x1)/2,(b.y0+b.y1)/2).y<0;}
function halfExtent(it){const a=it.rot*Math.PI/180,W=it.w*50,H=it.h*50;return {x:Math.abs(W*Math.cos(a))+Math.abs(H*Math.sin(a)),y:Math.abs(W*Math.sin(a))+Math.abs(H*Math.cos(a))};}
function itemSVG(it,p){
  const def=TYPES[it.t]||TYPES.text;const x=it.x*100,y=it.y*100,fs=p.view.labelSize*100;
  let s=`<g data-id="${it.id}" class="it"><g transform="translate(${x} ${y}) rotate(${def.light?lightRot(it):it.rot})">${shapeSVG(it,def)}</g>`;
  const isRound=['mic','wmic','pmic','di','sdi'].includes(def.shape);
  if(def.input&&it.ch&&isRound){const m=Math.min(it.w,it.h)*100;const len=String(it.ch).length;const f=Math.min(m*.55,m*1.5/Math.max(len,1.6));
    s+=`<text x="${x}" y="${y}" font-size="${f}" font-weight="700" fill="#fff" text-anchor="middle" dominant-baseline="central" font-family="${MONO_FONT}">${esc(it.ch)}</text>`;}
  return s+'</g>';
}
/* A piece's name on the plan: its text, size and where it may go */
const AREAS=['zone','tent','riser','foh','area','deck','block','round','balcony','building','water'];
function itemNames(it,p,was){
  const def=TYPES[it.t]||TYPES.text,x=it.x*100,y=it.y*100,fs=p.view.labelSize*100,H=it.h*100,W=it.w*100,out=[];const named=it.showLabel!==false&&!!it.label,sh=def.shape;
  const put=(t,f,find,o)=>{const m=(o&&o.mono),k=was&&was[out.length],same=k&&k.size===it.w+'|'+it.h+'|'+it.rot,at=same?[[x+k.dx,y+k.dy,0]]:find();out.push(Object.assign({it,t,f,go:k?(same?0:Math.min(k.i,at.length-1)):null,w:m?[...t].length*f*.62:nameWidth(t,f)*(sh==='text'?1.1:1),h:f*1.05,at,fill:'#1d2433',weight:600,x,y},o));};
  if(AREAS.includes(sh)){const e=halfExtent(it),home=sh==='foh'?H*.25:sh==='riser'?H/2-fs*.9:sh==='deck'&&it.elev?-fs*.6:0;
    const inside=(dy,f,w)=>{const o=[[x,y+dy,0]],yy=Math.max(0,e.y-f*.9),xx=Math.max(0,e.x-w/2-f*.4);for(const v of [yy,0,-yy,yy*.5,-yy*.5])for(const h of [0,-1,1])o.push([x+h*xx,y+v,.8+Math.abs(h)*.4]);return o.concat([[x,y+e.y+f*.8,1.6],[x,y-e.y-f*.8,1.7],[x-xx,y+e.y+f*.8,2],[x+xx,y+e.y+f*.8,2],[x-xx,y-e.y-f*.8,2.1],[x+xx,y-e.y-f*.8,2.1]]);};
    if((sh==='deck'||sh==='riser')&&it.elev){const t='▲ '+it.elev,f=fs*.95;put(t,f,()=>inside(sh==='riser'?H/2-fs*2.1:named?fs*.75:0,f,[...t].length*f*.62),{mono:1,fill:'#3b4350',weight:700,area:1});}
    if(named)put(it.label,fs*1.1,()=>inside(home,fs*1.1,nameWidth(it.label,fs*1.1)),{fill:sh==='riser'?'#6e5a46':(it.color||def.color),area:1});return out;}
  if(!named)return out;
  if(sh==='text'){put(it.label,fs*1.5,()=>[[x,y,0]],{fill:it.color||def.color,weight:700,bare:1,area:1});return out;}
  const e=halfExtent(it),isRound=['mic','wmic','pmic','di','sdi'].includes(sh);let lbl=it.label;
  if(def.input&&it.ch&&!isRound)lbl=it.ch+' · '+lbl;if(def.monitor&&it.mix)lbl+=' (mix '+it.mix+')';if(def.light&&it.unit)lbl=it.unit;if(def.rig)lbl+=' · '+fmtLen(+it.z||0);
  if(sh==='pews'||sh==='seats'){const g=(it.gap||.9)*100,rows=Math.max(1,Math.floor((H+g*.45)/g));lbl+=' · '+rows+' rows'+(sh==='seats'?' · '+rows*Math.max(1,Math.floor(W/55))+' seats':'');}
  const w=nameWidth(lbl,fs),long=W>H*4||H>W*4;
  put(lbl,fs,()=>long?placesAlong(x,y,Math.max(W,H),(it.rot+(H>W?90:0))*Math.PI/180,e.x,e.y,fs,w):placesAround(x,y,e.x,e.y,w,fs),{ex:e.x,ey:e.y});
  return out;
}
/* All the names on the plan. extra: the stage's own words, edge: the page. Finding places is the slow part, so while
   something is being dragged or the view moves (still), every name keeps the place it had beside its gear. */
let nameSpots=null;
function namesSVG(list,p,extra,walls,edge,still){
  const old=still&&nameSpots&&nameSpots.plot===p.id&&nameSpots.extra.length===extra.length&&list.every(it=>nameSpots.items.has(it.id))?nameSpots:null;
  const names=[...extra],gear=[...walls];if(old)extra.forEach((n,i)=>{n.go=old.extra[i];});
  for(const it of list){const d=TYPES[it.t],k=['mic','wmic','pmic','di','sdi'].includes(d.shape)?9:d.light?6:['ramp','stairs'].includes(d.shape)?4:d.back||AREAS.includes(d.shape)||['text','arrow','tree','pews','seats'].includes(d.shape)?0:d.rig?1.2:3;
    if(k&&!old)gear.push(...gearBoxes(it.x*100,it.y*100,it.w*92,it.h*92,d.light?lightRot(it):it.rot,k));names.push(...itemNames(it,p,old&&old.items.get(it.id)));}
  const rank=n=>n.stage?0:n.bare?1:n.area?2:TYPES[n.it.t].light?3:4;names.sort((a,b)=>rank(a)-rank(b));
  const at=old&&names.every(n=>n.go!=null)?names.map(n=>n.at[n.go]):placeNames(names,gear,edge);
  if(!old){nameSpots={plot:p.id,extra:extra.map(()=>0),items:new Map(list.map(it=>[it.id,[]]))};
    names.forEach((n,i)=>{const a=at[i]||n.at[0],k=n.at.indexOf(a);if(!n.it)nameSpots.extra[extra.indexOf(n)]=k;else nameSpots.items.get(n.it.id).push({i:k,dx:a[0]-n.x,dy:a[1]-n.y,size:n.it.w+'|'+n.it.h+'|'+n.it.rot});});}
  let lines='',s='';
  names.forEach((n,i)=>{const a=at[i];if(!a)return;const x=r2(a[0]),y=r2(a[1]);
    if(n.ex!=null){const dx=Math.max(0,Math.abs(x-n.x)-n.ex-n.w/2),dy=Math.max(0,Math.abs(y-n.y)-n.ey-n.h/2);if(Math.hypot(dx,dy)>n.f*1.2){const tx=clamp(n.x,x-n.w/2,x+n.w/2),ty=clamp(n.y,y-n.h/2,y+n.h/2),gx=clamp(tx,n.x-n.ex,n.x+n.ex),gy=clamp(ty,n.y-n.ey,n.y+n.ey);lines+=`M${r2(gx)},${r2(gy)}L${r2(tx)},${r2(ty)}`;}} // a name that had to move away points back to its gear
    const t=`<text ${n.turn?`transform="translate(${x} ${y}) rotate(${n.turn})"`:`x="${x}" y="${y}"`} font-size="${r2(n.f)}" font-weight="${n.weight}" fill="${n.fill}"${n.bare?' letter-spacing="1"':` stroke="#fbfbf8" stroke-width="${r2(n.f*(n.halo||.22))}" stroke-linejoin="round" paint-order="stroke"`}${n.space?` letter-spacing="${r2(n.space)}"`:''} text-anchor="middle" dominant-baseline="central" font-family="${n.mono?MONO_FONT:LABEL_FONT}">${esc(n.t)}</text>`;
    s+=n.it?`<g data-id="${n.it.id}" class="it">${t}</g>`:`<g pointer-events="none">${t}</g>`;});
  return (lines?`<path d="${lines}" stroke="#4a5364" stroke-width="${r2(p.view.labelSize*7)}" fill="none" pointer-events="none"/>`:'')+s;
}

/* ---------- Plot model ---------- */
function blankPlot(venue){
  const o=venue==='outdoor';
  return {v:1,id:uid(),name:o?'Outdoor event':'Indoor event',event:'',date:'',venue:o?'outdoor':'indoor',units:'m',notes:'',
    stage:{w:o?10:8,d:o?7:5,thrustW:0,thrustD:0,steps:o?0:2,stepD:.35,height:o?'1.2 m':'',pts:null,shape:'rect',stepW:0,stepX:'',stepWrap:false},
    look:{deck:'',deckTex:'plain',step:'',wall:'',aud:'',audTex:'plain',ground:'',back:''},cam:{x:null,y:null,eye:null},rider:null,gear:{},
    env:{ceil:o?6:5,rake:0,pts:null,light:o?'day':'room',surround:o?6:2,behind:o?3:.5,audience:o?18:8,audienceLabel:o?'Audience field':'Audience',walls:true,canopy:o,wind:'',sun:''},
    grid:{show:true,size:1,snap:.1},view:{labelSize:o?.26:.18,titleBlock:true,dims:true,lx:true,beams:true,haze:45,house:o?80:35,crowd:false,tags:false},items:[]};
}
function mk(t,x,y,o){const d=TYPES[t];return Object.assign({id:uid(),t,x,y,w:d.w,h:d.h,rot:d.rot,label:d.label,ch:d.ch||'',stand:d.stand,p48:!!d.p48,mix:d.mix||'',notes:d.notes||'',color:'',showLabel:!d.noLabel,lock:false},d.hang?{z:d.z}:{},d.lift?{lift:d.lift}:{},d.light?{mount:d.mount,z:d.z,gel:d.gel,int:100,beam:d.beam,on:true,ax:null,ay:null,az:0,unit:'',uni:1,addr:'',dmx:d.dmx,watts:d.watts}:{},d.gap?{gap:d.gap}:{},d.count?{count:d.count}:{},o||{});}
const TEMPLATES={
  indoor:{name:'Blank indoor',desc:'Room with walls, 8 × 5 m stage, two steps down.',make:()=>blankPlot('indoor')},
  outdoor:{name:'Blank outdoor',desc:'Open ground, 10 × 7 m stage with canopy.',make:()=>blankPlot('outdoor')},
  church:{name:'Church Sunday',desc:'Church layout: kit and keys house left, pulpit centre, wedges on the steps.',make:()=>{
    const p=blankPlot('indoor');Object.assign(p,{name:'Church Sunday',event:'Sunday worship',notes:'Vocal mics move by service. No drum overheads; Tom 1 has no mic.'});
    Object.assign(p.stage,{w:12.3,d:4.3,steps:3,stepD:.36});Object.assign(p.env,{surround:.5,behind:.1,audience:4,audienceLabel:'Congregation (pews)'});
    p.items=[mk('riser',3.04,1.34,{w:3,h:2.2,label:'Drum riser (rug)'}),
      mk('cym',2.21,1.48,{w:.64,h:.64,showLabel:false}),mk('cym',2.45,1.53,{w:.52,h:.52,showLabel:false}),
      mk('ftom',1.96,.64,{label:'FT2',color:'#d3d8e0',showLabel:false}),mk('ftom',2.32,.97,{label:'FT1',showLabel:false}),
      mk('throne',3.04,.52),mk('kick',3.04,1.49,{w:.76,h:.76,showLabel:false}),mk('rtom',2.76,.94,{color:'#8c2b2b',showLabel:false}),mk('rtom',3.26,.88,{showLabel:false}),
      mk('snare',3.76,1.1,{w:.42,h:.42,showLabel:false}),mk('china',3.78,1.59,{w:.56,h:.56,showLabel:false}),mk('hh',4.14,.85,{w:.44,h:.44,showLabel:false}),
      mk('inst',3.04,2.03,{label:'Kick',stand:'Kick port'}),mk('clip',4.01,1.39,{label:'Snare',stand:'Clip',notes:'Tape on head is dampening'}),mk('inst',4.37,1.07,{label:'Hi-hat',notes:'Also catches cymbal spill'}),
      mk('clip',3.49,1.15,{label:'Tom 2'}),mk('clip',1.91,1.08,{label:'Floor tom 1'}),mk('clip',1.65,.81,{label:'Floor tom 2'}),
      mk('tb',2.91,.19,{label:'Talkback (drums)'}),mk('snake',3.04,2.3,{w:.5,h:.18,showLabel:false}),
      mk('keys',.77,.71,{w:1.06,h:.34}),mk('sdi',.77,1.03,{label:'Keys L/R'}),mk('tb',.49,1.4,{label:'Talkback (keys)'}),
      mk('chair',4.88,.6),mk('chair',5.24,.6),mk('chair',7.04,.6),mk('chair',7.4,.6),
      mk('pulpit',6.14,3.24,{w:1.4,h:.8}),mk('podium',6.14,2.56),
      mk('tv',10.44,3.52,{label:'TV (confidence)'}),
      mk('wedge',7.52,4.79,{w:.96,h:.42,label:'Wedge A'}),mk('wedge',9.42,4.79,{w:.96,h:.42,label:'Wedge B'}),
      mk('flown',.2,4.85,{w:.32,h:.8,rot:90,label:'Main L'}),mk('flown',12.1,4.85,{w:.32,h:.8,rot:-90,label:'Main R'}),
      mk('sub',.77,6.02,{w:.86,h:.76,label:'Sub L'}),mk('sub',10.87,6.02,{w:.86,h:.76,label:'Sub R'}),
      mk('lectern',2.25,5.93),mk('vox',2.25,6.45,{label:'Lectern mic',stand:'Straight stand'}),
      mk('ramp',11.86,3.71,{w:.84,h:3.34}),mk('zone',6.14,.16,{w:2,h:.26,label:'Wall niche',color:'#4f7f3a'})];
    return p;}},
  band:{name:'Outdoor band',desc:'Five-piece band, ground-stacked PA, FOH 15 m out, generator. Channel numbers are an example.',make:()=>{
    const p=blankPlot('outdoor');Object.assign(p,{name:'Outdoor band',event:'Outdoor concert'});p.env.wind='from stage left';
    const L=[mk('riser',5,1.5,{w:2.4,h:2.4,label:'Drum riser 2.4 × 2.4 m'}),mk('kit',5,1.4),
      mk('inst',5,2.45,{ch:'1',label:'Kick',stand:'Kick port'}),mk('clip',5.75,1.75,{ch:'2',label:'Snare'}),mk('inst',6.15,1.15,{ch:'3',label:'Hi-hat',stand:'Short boom'}),
      mk('clip',4.8,1.0,{ch:'4',label:'Rack tom'}),mk('clip',4.15,1.75,{ch:'5',label:'Floor tom'}),mk('inst',4.2,.5,{ch:'6',label:'OH L',stand:'Tall boom'}),mk('inst',5.8,.5,{ch:'7',label:'OH R',stand:'Tall boom'}),
      mk('bassamp',2.2,1.1),mk('di',2.2,1.7,{ch:'8',label:'Bass DI'}),mk('gtramp',7.9,1.1),mk('inst',7.9,1.55,{ch:'9',label:'Gtr amp'}),
      mk('keys',8.1,3.4),mk('sdi',8.1,3.9,{ch:'10/11',label:'Keys L/R'}),mk('musician',8.1,2.8,{label:'Keys'}),
      mk('vocalist',5,5.2,{label:'Lead'}),mk('vox',5,5.65,{ch:'12',label:'Lead vox'}),mk('vocalist',3,5,{label:'BGV 1'}),mk('vox',3,5.45,{ch:'13',label:'BGV 1'}),mk('vocalist',7,5,{label:'BGV 2'}),mk('vox',7,5.45,{ch:'14',label:'BGV 2'}),
      mk('wedge',5,6.4,{mix:'1',label:'Lead wedge'}),mk('wedge',3,6.2,{mix:'2',label:'BGV wedge'}),mk('wedge',7,6.2,{mix:'3',label:'BGV wedge'}),mk('drumfill',6.6,1.5,{mix:'4'}),
      mk('sidefill',.5,3.6,{mix:'5'}),mk('sidefill',9.5,3.6,{rot:-90,mix:'5'}),
      mk('main',-1,6.4,{w:.8,h:.6,label:'Main L'}),mk('main',11,6.4,{w:.8,h:.6,label:'Main R'}),mk('sub',-1,7.5,{w:.8,h:.8,label:'Sub L'}),mk('sub',11,7.5,{w:.8,h:.8,label:'Sub R'}),
      mk('snake',5,3.1,{label:'Stage box'}),mk('foh',5,22,{w:3,h:2,label:'FOH (15 m)'}),mk('tent',5,22,{w:4,h:4,label:'',showLabel:false}),
      mk('power',-2.6,.6,{label:'Power drop'}),mk('distro',-2.4,1.4),mk('generator',-4.2,-1.6),
      mk('post',-.3,-.3),mk('post',10.3,-.3),mk('post',-.3,7.3),mk('post',10.3,7.3),
      mk('barricade',3,9.3),mk('barricade',5,9.3),mk('barricade',7,9.3),mk('cramp',5,12,{rot:90,label:'Snake run'}),mk('tree',-4.5,8,{w:4,h:4}),mk('tree',14.5,4,{w:3.5,h:3.5})];
    p.items=L;return p;}},
  lit:{name:'Church Sunday with lights',desc:'The church layout plus an example lighting rig to adjust.',make:()=>{const p=TEMPLATES.church.make();p.name='Church Sunday with lights';const keep=plot;plot=normalize(p);const add=starterRig();plot=keep;p.items.push(...add);return p;}}
};

/* ---------- State ---------- */
let plot=null,selId=null,hist=[],fut=[],lastSaved='',dirty=false;
let vb={x:0,y:0,w:1000,h:700},mode='plan',shapeEdit=null,ptSel=-1;const vbs={};
const LS_KEY='stageplotter.draft.v1',LS_LIB='stageplotter.lib.v1',LS_BAD='stageplotter.lib.v1.damaged';
function lsGet(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function lsSet(k,v){try{localStorage.setItem(k,v);return true;}catch(e){return false;}} // false: the browser would not store it
function lsDel(k){try{localStorage.removeItem(k);}catch(e){}}
/* Unsaved work: every tab keeps its own draft, so tabs can't overwrite each other. LS_KEY is the newest of them, for the next visit. */
const LS_DRAFT='msp.stagem.draft.v1.',SS_TAB='msp.stagem.tab';
let slot='',kept='',draftFull=false,tabs=null;const openTabs=new Set();
const newSlot=()=>{slot=uid();try{sessionStorage.setItem(SS_TAB,slot);}catch(e){}};
// This tab's own draft is the one a reload opens, so it goes first: with no room for both, the shared copy makes way.
function keepDraft(s){s=s||snapshot();if(s===kept)return;const was=draftFull;let own=lsSet(LS_DRAFT+slot,s);
  if(!own){const old=lsGet(LS_KEY);lsDel(LS_KEY);own=lsSet(LS_DRAFT+slot,s);if(!own&&old)lsSet(LS_KEY,old);}
  if(own)lsSet(LS_KEY,s);draftFull=!own;kept=own?s:'';
  if(draftFull&&!was)toast('This browser’s storage is full, so your changes are not being kept. Export a plot file.');}
/* Would closing or reloading now lose work? letGo is the plot someone chose to leave behind. */
let letGo='';
function wouldLose(){keepDraft();const s=snapshot();return draftFull&&s!==letGo&&s!==lastSaved&&(dirty||s!==hist[hist.length-1]);}
const draftKeys=()=>{try{return Object.keys(localStorage).filter(k=>k.startsWith(LS_DRAFT));}catch(e){return [];}};
/* every stored plot as text: used to see which photos are still needed */
const storedText=()=>[LS_KEY,LS_LIB,LS_BAD,...draftKeys()].map(k=>lsGet(k)||'').join('');
const isSaved=s=>{try{const id=JSON.parse(s).id;const d=localLib().find(x=>x.id===id);return !!d&&JSON.stringify(d.plot)===s;}catch(e){return false;}};
/* drafts left by tabs that are closed, and never saved */
function leftovers(){const out=[],now=snapshot();for(const k of draftKeys()){const id=k.slice(LS_DRAFT.length);if(id===slot||openTabs.has(id))continue;const s=lsGet(k);if(!s)continue;let p=null;try{p=JSON.parse(s);}catch(e){}
    if(!p||!Array.isArray(p.items)||s===now||isSaved(s)){lsDel(k);continue;}out.push({key:k,plot:p});}return out;}
function openLeftover(k){const o=leftovers().find(x=>x.key===k);if(!o)return;const before=slot,raw=lsGet(k);if(!tryPlot(o.plot,()=>newSlot()))return;lsDel(k);keepDraft();const s=lsGet(LS_DRAFT+before);if(s&&draftKeys().some(q=>q!==LS_DRAFT+before&&lsGet(q)===s))lsDel(LS_DRAFT+before);if(draftFull)keepDraft();if(draftFull)lsSet(k,raw);lastSaved='';dirty=true;updateStatus();toast('Opened '+(o.plot.name||'plot')+'. Save it to keep it.');}
/* tabs tell each other which draft is theirs */
function meetTabs(){try{tabs=new BroadcastChannel('msp.stagem.tabs');}catch(e){return;}const me=uid();
  tabs.onmessage=e=>{const m=e.data||{};if(m.from===me)return;if(m.ask)tabs.postMessage({from:me,slot});if(!m.slot)return;
    if(m.slot===slot&&!m.ask){const s=snapshot();newSlot();kept='';keepDraft(s);tabs.postMessage({from:me,slot});}else if(m.slot!==slot)openTabs.add(m.slot);}; // a duplicated tab starts with the same draft
  tabs.postMessage({from:me,slot,ask:true});}
function snapshot(){stampGear();return JSON.stringify(plot);}
function commit(){const s=snapshot();if(hist.length&&hist[hist.length-1]===s)return;hist.push(s);if(hist.length>120)hist.shift();fut=[];dirty=s!==lastSaved;keepDraft(s);updateStatus();updateUndo();}
function undo(){if(hist.length<2)return;fut.push(hist.pop());plot=JSON.parse(hist[hist.length-1]);afterHist();}
function redo(){if(!fut.length)return;const s=fut.pop();hist.push(s);plot=JSON.parse(s);afterHist();}
function afterHist(){if(selId&&!plot.items.find(i=>i.id===selId))selId=null;keepDraft();dirty=snapshot()!==lastSaved;renderAll();updateStatus();updateUndo();}
function updateUndo(){$('#undoBtn').disabled=hist.length<2;$('#redoBtn').disabled=!fut.length;}
function setPlot(p,keepView,boot){const was=plot,gone=dropGear(p);try{plot=normalize(p);worldSVG(false);frontSVG(false);}catch(e){plot=was;Object.assign(TYPES,gone);throw e;} // draw it once first: a plot that can't be drawn must not replace a good one
  renderPalette();selId=null;hist=[snapshot()];fut=[];renderAll();if(!keepView)fit();if(boot)kept=snapshot();else keepDraft();updateUndo();}
function tryPlot(p,first){const was=slot,k=kept;try{if(first)first();setPlot(p);return true;}catch(e){console.error(e);if(slot!==was){slot=was;kept=k;try{sessionStorage.setItem(SS_TAB,was);}catch(e2){}}toast('That plot is damaged and could not be opened.');return false;}}
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{},str=(v,d)=>typeof v==='string'?v:typeof v==='number'?String(v):d||'';
function normalize(p){p=Object.assign({},obj(p));p.venue=p.venue==='outdoor'?'outdoor':'indoor';for(const k of ['stage','env','grid','view','look','cam','gear'])p[k]=obj(p[k]);const b=blankPlot(p.venue);const out=Object.assign(b,p);out.stage=Object.assign(b.stage,p.stage||{});out.env=Object.assign(blankPlot(out.venue).env,p.env||{});out.grid=Object.assign({show:true,size:1,snap:.1},p.grid||{});out.view=Object.assign(blankPlot(out.venue).view,{labelSize:.18},p.view||{});out.look=Object.assign(blankPlot(out.venue).look,p.look||{});out.cam=Object.assign({x:null,y:null,eye:null},p.cam||{});adoptGear(p.gear);
  const ids=new Set();out.items=(Array.isArray(p.items)?p.items:[]).filter(i=>i&&typeof i==='object'&&own(TYPES,i.t)).map(i=>safeItem(Object.assign(mk(i.t,0,0),i))).map(i=>{if(ids.has(i.id))i.id=uid();ids.add(i.id);return i;});if(!/^[\w-]{1,40}$/.test(out.id||''))out.id=uid();return cleanPhoto(safePlot(out));}
function sel(){return plot.items.find(i=>i.id===selId)||null;}
const U=()=>plot.units==='ft'?3.28084:1;
const fmtLen=m=>{const v=m*U();return (Math.round(v*10)/10)+' '+plot.units;};

/* ---------- World geometry ---------- */
function worldBounds(){
  const e=plot.env,b=SB(),R=polyBounds(roomPoly());const tH=titleH();
  let x0=Math.min(R.x0,b.x0),x1=Math.max(R.x1,b.x1),y0=Math.min(R.y0,b.y0)-(plot.view.titleBlock?tH*1.5+.6:.8),y1=Math.max(R.y1,b.y1);
  for(const it of plot.items){if(isLight(it)&&!plot.view.lx)continue;const h=halfExtent(it);x0=Math.min(x0,it.x-h.x/100-.3);x1=Math.max(x1,it.x+h.x/100+.3);y0=Math.min(y0,it.y-h.y/100-.3);y1=Math.max(y1,it.y+h.y/100+.5);}
  return {x0,y0,x1,y1};
}
function titleH(){const s=plot.stage,e=plot.env;return clamp((s.w+2*Math.min(e.surround,s.w))*.075,.9,3.2);}

function worldSVG(withSel,still){
  calcHeights();
  const p=plot,s=p.stage,e=p.env,K=p.look,o=p.venue==='outdoor';const B=worldBounds(),b=SB(),RP=roomPoly(),R=polyBounds(RP),at=audTop();const X=v=>r2(v*100);
  const fs=p.view.labelSize*100;let g='';
  const words=[],word=(t,f,at,o)=>{const l=(o.mono?t.length*f*.62:nameWidth(t,f))+t.length*(o.space||0);words.push(Object.assign({t,f,at,stage:1,fill:'#5b6470',weight:600,w:o.turn?f:l,h:o.turn?l:f},o));};
  const edgeWord=(t,l,r,y)=>{const f=fs*.75,w=nameWidth(t,f)/2+10;word(t,f,[[r-w,y-f*.3,0],[l+w,y-f*.3,1],[(l+r)/2,y-f*.3,1.5],[(l+3*r)/4,y-f*.3,1.6],[(3*l+r)/4,y-f*.3,1.7]],{});}; // at the right end, or where nothing is in the way
  g+=`<rect x="${X(B.x0)-2000}" y="${X(B.y0)-2000}" width="${X(B.x1-B.x0)+4000}" height="${X(B.y1-B.y0)+4000}" fill="${K.ground||(o?'#eef3e6':'#f7f7f4')}"/>`;
  // audience area, room or site
  const af=K.aud||(o?'#e2ecd6':'#f1ece3');
  if(e.pts)g+=`<path d="${polyPath(RP)}" fill="${af}" ${o?'stroke="#7d8f5a" stroke-width="3" stroke-dasharray="16 10"':''}/>`;
  else g+=`<rect x="${X(R.x0)}" y="${X(at+.3)}" width="${X(R.w)}" height="${X(Math.max(e.audience-.3,.3))}" fill="${af}"/>`;
  const ly=e.pts?(at+R.y1)/2:at+.3+Math.max(e.audience-.3,.3)/2;
  if(ly>at)g+=`<text x="${X((b.x0+b.x1)/2)}" y="${X(ly)}" font-size="${fs*1.25}" font-weight="600" letter-spacing="${fs*.12}" fill="#6b7280" text-anchor="middle" dominant-baseline="central" font-family="${LABEL_FONT}">${esc((e.audienceLabel||'').toUpperCase())}</text>`;
  if(e.rake>0)g+=`<text x="${X((b.x0+b.x1)/2)}" y="${X(R.y1)-12}" font-size="${fs*.75}" fill="#6b7280" text-anchor="middle" font-family="${LABEL_FONT}">Floor rises ${fmtLen(e.rake)} to the back</text>`;
  if(!o&&e.walls){const wc=K.wall||'#1d2433';g+=e.pts?`<path d="${polyPath(RP)}" fill="none" stroke="${wc}" stroke-width="12" stroke-linejoin="miter"/>`:`<path d="M${X(R.x0)},${X(R.y1)} V${X(R.y0)} H${X(R.x1)} V${X(R.y1)}" fill="none" stroke="${wc}" stroke-width="12" stroke-linejoin="miter"/>`;}
  if(o&&e.canopy)g+=`<rect x="${X(b.x0-.5)}" y="${X(b.y0-.5)}" width="${X(b.w+1)}" height="${X(b.h+1)}" fill="none" stroke="#4f7f3a" stroke-width="4" stroke-dasharray="20 12"/><text x="${X(b.x1+.5)-8}" y="${X(b.y0-.5)-10}" font-size="${fs*.8}" fill="#4f7f3a" text-anchor="end" font-family="${LABEL_FONT}" font-weight="600">CANOPY / ROOF LINE</text>`;
  // steps
  if(s.steps>0){const sc=i=>K.step||['#e2e6ec','#e9ecf1','#f0f2f5','#f4f6f8'][i%4];
    if(s.stepWrap)for(let i=s.steps-1;i>=0;i--)g+=`<path d="${polyPath(offsetPoly(stagePoly(),(i+1)*s.stepD))}" fill="${sc(i)}" stroke="#b9c1cb" stroke-width="2"/>`;
    else for(let i=0;i<s.steps;i++){const r=stepRect(i),ext=i===0&&s.pts?Math.min(b.h/2,3):0;g+=`<rect x="${X(r.x)}" y="${X(r.y-ext)}" width="${X(r.w)}" height="${X(r.h+ext)}" fill="${sc(i)}" stroke="#b9c1cb" stroke-width="2"/>`;}
    const r=stepRect(0);edgeWord(`${s.steps} step${s.steps>1?'s':''} down`,X(s.stepWrap?b.x0:r.x),X(s.stepWrap?b.x1:r.x+r.w),X(stepsY())-8);}
  // stage deck
  const dp=polyPath(stagePoly());g+=`<path d="${dp}" fill="${K.deck||'#e7ebf0'}" stroke="#7d8896" stroke-width="5"/>`;
  if(p.grid.show&&p.grid.size>0){const gs=p.grid.size;let l='';for(let x=b.x0+gs;x<b.x1-1e-6;x+=gs)l+=`M${X(x)},${X(b.y0)}V${X(b.y1)}`;for(let y=b.y0+gs;y<b.y1-1e-6;y+=gs)l+=`M${X(b.x0)},${X(y)}H${X(b.x1)}`;g+=`<clipPath id="deckClip"><path d="${dp}"/></clipPath><path d="${l}" stroke="#8f9aa8" stroke-opacity=".45" stroke-width="1.5" fill="none" clip-path="url(#deckClip)"/>`;}
  if(s.height)edgeWord('Deck height '+s.height,X(b.x0),X(b.x1),X(s.pts?b.y1:s.d)-12);
  // orientation labels
  const topY=X(o?b.y0:Math.min(b.y0,R.y0))-16,mx=X((b.x0+b.x1)/2),my=X((b.y0+(s.pts?b.y1:s.d))/2);
  const half=X(b.w)/2,tall=X((s.pts?b.y1:s.d)-b.y0)/2,along=(x,y,dx,dy)=>[0,-.3,.3,-.6,.6].map(k=>[x+dx*k,y+dy*k,Math.abs(k)*3]);
  word('UPSTAGE',fs*.8,along(mx,topY-fs*.28,half,0),{space:fs*.12});
  word('STAGE RIGHT · HOUSE LEFT',fs*.72,along(X(b.x0)-16-fs*.25,my,0,tall),{space:fs*.08,turn:-90});
  word('STAGE LEFT · HOUSE RIGHT',fs*.72,along(X(b.x1)+16+fs*.25,my,0,tall),{space:fs*.08,turn:90});
  // dimensions
  if(p.view.dims){const dy=topY-fs*1.6,dx=X(b.x1)+fs*2.1,tk=10,L=X(b.x0),Rr=X(b.x1),T0=X(b.y0),D=X(s.pts?b.y1:s.d);
    g+=`<g stroke="#8a93a3" stroke-width="2"><line x1="${L}" y1="${dy}" x2="${Rr}" y2="${dy}"/><line x1="${L}" y1="${dy-tk}" x2="${L}" y2="${dy+tk}"/><line x1="${Rr}" y1="${dy-tk}" x2="${Rr}" y2="${dy+tk}"/>`+
      `<line x1="${dx}" y1="${T0}" x2="${dx}" y2="${D}"/><line x1="${dx-tk}" y1="${T0}" x2="${dx+tk}" y2="${T0}"/><line x1="${dx-tk}" y1="${D}" x2="${dx+tk}" y2="${D}"/></g>`;
    const num=(t,at,turn)=>word(t,fs*.75,at,{mono:1,fill:'#4a5364',turn,halo:turn?.8:0});num(fmtLen(b.w),along(L+(Rr-L)*.25,dy-8-fs*.22,(Rr-L)*.3,0));num(fmtLen((D-T0)/100),[.75,.5,.25,.9].map((k,i)=>[dx,T0+(D-T0)*k,i]),90);} // the length sits on its line, clear of the wall beside it
  // wind / sun
  const dirs={'from upstage':0,'from stage left':90,'from downstage':180,'from stage right':-90};
  let ix=X(R.x1)-fs*2.2,iy=X(B.y0)+fs*2.4;
  if(o&&e.wind&&dirs[e.wind]!==undefined){const a=dirs[e.wind]+180;
    g+=`<g transform="translate(${ix} ${iy}) rotate(${a})"><line x1="0" y1="${-fs*1.2}" x2="0" y2="${fs*1.1}" stroke="#2f6f9f" stroke-width="${fs*.14}" stroke-linecap="round"/><path d="M${-fs*.45},${fs*.55} L0,${fs*1.3} L${fs*.45},${fs*.55} Z" fill="#2f6f9f" transform="rotate(180)"/></g><text x="${ix}" y="${iy+fs*2.1}" font-size="${fs*.7}" fill="#2f6f9f" text-anchor="middle" font-family="${LABEL_FONT}" font-weight="600">WIND ${esc(e.wind.toUpperCase())}</text>`;ix-=fs*5;}
  if(o&&e.sun&&dirs[e.sun]!==undefined){const a=dirs[e.sun]*Math.PI/180;const sx=ix+Math.sin(a)*fs*1.2,sy=iy-Math.cos(a)*fs*1.2;
    g+=`<circle cx="${ix}" cy="${iy}" r="${fs*1.3}" fill="none" stroke="#c9a227" stroke-width="2" stroke-dasharray="6 6"/><circle cx="${sx}" cy="${sy}" r="${fs*.45}" fill="#e0b52e"/><text x="${ix}" y="${iy+fs*2.1}" font-size="${fs*.7}" fill="#9a7a12" text-anchor="middle" font-family="${LABEL_FONT}" font-weight="600">SUN ${esc(e.sun.toUpperCase())}</text>`;}
  // items: floor first, then beams, then what hangs above
  const lay=it=>isLight(it)?3:(TYPES[it.t].hang&&TYPES[it.t].shape!=='flown'?2:0);
  for(const it of p.items)if(lay(it)===0)g+=itemSVG(it,p);
  if(p.view.lx){if(p.view.beams){const cl=!o&&e.walls;g+=cl?`<clipPath id="roomClip"><path d="${polyPath(RP)}"/></clipPath><g clip-path="url(#roomClip)">`:'<g>';for(const it of p.items)if(isLight(it)&&it.on!==false)g+=planBeam(it);g+='</g>';}
    for(const l of [2,3])for(const it of p.items)if(lay(it)===l)g+=itemSVG(it,p);}
  else for(const it of p.items)if(lay(it)===2&&!isRig(it))g+=itemSVG(it,p);
  const wl=(x0,y0,x1,y1)=>({x0:X(x0)-6,y0:X(y0)-6,x1:X(x1)+6,y1:X(y1)+6,k:4}),walls=!o&&e.walls&&!e.pts?[wl(R.x0,R.y0,R.x0,R.y1),wl(R.x0,R.y0,R.x1,R.y0),wl(R.x1,R.y0,R.x1,R.y1)]:[];
  if(ly>at){const w=nameWidth(e.audienceLabel,fs*1.25)*1.25/2,x=X((b.x0+b.x1)/2);walls.push({x0:x-w,x1:x+w,y0:X(ly)-fs*.6,y1:X(ly)+fs*.6,k:5});}
  if(p.view.titleBlock)walls.push({x0:X(B.x0),y0:X(B.y0),x1:X(B.x0)+X(b.w)*.45,y1:X(B.y0)+titleH()*100,k:20});
  g+=namesSVG(p.items.filter(it=>p.view.lx||!isLight(it)&&!(isRig(it)&&lay(it)===2)),p,words,walls,{x0:X(B.x0)-20,y0:X(B.y0),x1:X(B.x1)+20,y1:X(B.y1)+20},still);
  if(withSel){g+=seatMark();}
  // title block
  if(p.view.titleBlock){const th=titleH()*100,tx=X(B.x0)+th*.12,ty=X(B.y0)+th*.12;const t1=th*.36,t2=th*.17;
    const sub=[p.event,p.date,(p.venue==='outdoor'?'Outdoor':'Indoor'),'House view'].filter(Boolean).join('  ·  ');
    const bar=niceBar(b.w);
    g+=`<text x="${tx}" y="${ty+t1}" font-size="${t1}" font-weight="700" fill="#1d2433" font-family="${LABEL_FONT}">${esc(p.name||'Stage plot')}</text>`+
      `<text x="${tx}" y="${ty+t1+t2*1.5}" font-size="${t2}" fill="#4a5364" font-family="${LABEL_FONT}">${esc(sub)}</text>`;
    const by=ty+t1+t2*2.7,bw=X(bar.m);
    g+=`<g><rect x="${tx}" y="${by}" width="${bw/2}" height="${t2*.4}" fill="#1d2433"/><rect x="${tx+bw/2}" y="${by}" width="${bw/2}" height="${t2*.4}" fill="#fff" stroke="#1d2433" stroke-width="2"/>`+
      `<text x="${tx+bw+t2*.4}" y="${by+t2*.35}" font-size="${t2*.8}" fill="#4a5364" font-family="${MONO_FONT}">${bar.label}</text></g>`;
    if(p.notes)g+=`<text x="${tx}" y="${by+t2*1.6}" font-size="${t2*.85}" fill="#4a5364" font-family="${LABEL_FONT}">${esc(p.notes.split('\n')[0].slice(0,140))}</text>`;
  }
  if(withSel){const it=sel();if(it)g+=selSVG(it);if(shapeEdit)g+=shapeHandles();}
  return g;
}
function niceBar(w){const ft=plot.units==='ft';const target=w/4;const opts=ft?[1,2,5,10,20,50]:[.5,1,2,5,10,20];let best=opts[0];for(const v of opts){const m=ft?v/3.28084:v;if(m<=target)best=v;}return {m:ft?best/3.28084:best,label:best+' '+(ft?'ft':'m')};}
function pxPerCm(){const svg=$('#svg');return svg.clientWidth/vb.w||1;}
function selSVG(it){
  const k=1/pxPerCm();const W=it.w*100,H=it.h*100,pad=6*k;const def=TYPES[it.t];
  let s=`<g transform="translate(${it.x*100} ${it.y*100}) rotate(${def.light?lightRot(it):it.rot})" pointer-events="none"><rect x="${-W/2-pad}" y="${-H/2-pad}" width="${W+2*pad}" height="${H+2*pad}" fill="none" stroke="#3f7300" stroke-width="${2*k}" stroke-dasharray="${6*k} ${4*k}"/></g>`;
  if(def.light)s+=aimSVG(it.x*100,it.y*100,aimPos(it).x*100,aimPos(it).y*100,k);
  if(it.lock||(def.light&&!def.linear))return s;
  const a=it.rot*Math.PI/180,rd=H/2+pad+22*k;const rx=it.x*100+Math.sin(a)*rd,ry=it.y*100-Math.cos(a)*rd;
  s+=`<line x1="${it.x*100+Math.sin(a)*(H/2+pad)}" y1="${it.y*100-Math.cos(a)*(H/2+pad)}" x2="${rx}" y2="${ry}" stroke="#3f7300" stroke-width="${1.5*k}" pointer-events="none"/>`;
  s+=`<circle data-h="rot" cx="${rx}" cy="${ry}" r="${8*k}" fill="#fff" stroke="#3f7300" stroke-width="${2*k}" style="cursor:grab"/>`;
  if(def.shape!=='text'||true){const cx=W/2+pad,cy=H/2+pad;const hx=it.x*100+cx*Math.cos(a)-cy*Math.sin(a),hy=it.y*100+cx*Math.sin(a)+cy*Math.cos(a);
    s+=`<rect data-h="size" x="${hx-7*k}" y="${hy-7*k}" width="${14*k}" height="${14*k}" fill="#3f7300" stroke="#fff" stroke-width="${1.5*k}" style="cursor:nwse-resize"/>`;}
  return s;
}

/* ---------- Rendering ---------- */
const svg=$('#svg');
let raf=0,viewOnly=true;function renderSheet(view){if(view!=='view')viewOnly=false;if(raf)return;raf=requestAnimationFrame(()=>{raf=0;draw();viewOnly=true;});} // 'view': only the zoom or position changed
function draw(){if(mode==='rider')return;if(mode==='photo'){renderPhoto();return;}if(mode==='3d'){calcHeights();view3d();return;}svg.setAttribute('viewBox',`${vb.x} ${vb.y} ${vb.w} ${vb.h}`);svg.innerHTML=mode==='front'?frontSVG(true):worldSVG(true,!!drag||viewOnly);}
function renderAll(){palCounts();renderSheet();renderHeader();renderLists();renderInspector();syncViewbar();if(mode==='rider')renderRider();}
function fit(){if(mode==='3d'){V3&&V3.reset();return;}if(mode==='photo'){phFitView();return;}if(mode==='rider')return;const B=mode==='front'?frontBounds():worldBounds();const pad=.6;let w=(B.x1-B.x0+2*pad)*100,h=(B.y1-B.y0+2*pad)*100;const cw=svg.clientWidth||800,chh=svg.clientHeight||500;const ar=cw/chh;
  let x=(B.x0-pad)*100,y=(B.y0-pad)*100;if(w/h>ar){const nh=w/ar;y-=(nh-h)/2;h=nh;}else{const nw=h*ar;x-=(nw-w)/2;w=nw;}vb={x,y,w,h};fitVb=Object.assign({},vb);renderSheet();}
function zoomAt(f,px,py){if(mode==='photo'){phZoom(f,px,py);return;}if(mode==='3d'){V3&&V3.dolly(1/f);return;}const cw=svg.clientWidth,chh=svg.clientHeight;if(px==null){px=cw/2;py=chh/2;}const wx=vb.x+px/cw*vb.w,wy=vb.y+py/chh*vb.h;
  const nw=clamp(vb.w/f,150,40000);const r=nw/vb.w;vb={x:wx-(wx-vb.x)*r,y:wy-(wy-vb.y)*r,w:nw,h:vb.h*r};renderSheet('view');}
function toWorld(ev){const r=svg.getBoundingClientRect();return {x:(vb.x+(ev.clientX-r.left)/r.width*vb.w)/100,y:(vb.y+(ev.clientY-r.top)/r.height*vb.h)/100};}
/* When the space for the stage changes, a view nobody has zoomed or moved is fitted again; otherwise the zoom and the middle stay put. */
let fitVb=null,stageBox=[0,0];const wasFitted=()=>!!fitVb&&['x','y','w','h'].every(k=>fitVb[k]===vb[k]);
new ResizeObserver(()=>{const el=$('#sheetwrap'),cw=el.clientWidth,chh=el.clientHeight,[ow,oh]=stageBox;if(!cw||!chh)return;stageBox=[cw,chh];if(mode==='3d'||mode==='rider')return;
  if(mode==='photo'){phResize(ow,oh,cw,chh);return;}if(wasFitted()){fit();return;}const s=ow?vb.w/ow:vb.w/cw,w=s*cw,h=s*chh;vb={x:vb.x+(vb.w-w)/2,y:vb.y+(vb.h-h)/2,w,h};renderSheet();}).observe($('#sheetwrap'));

/* ---------- Pointer interaction ---------- */
const pointers=new Map();let drag=null;
const snapV=v=>{const s=plot.grid.snap;return s>0?Math.round(v/s)*s:v;};
svg.addEventListener('pointerdown',ev=>{
  svg.setPointerCapture(ev.pointerId);pointers.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});
  if(pointers.size===2){const [a,b]=[...pointers.values()];drag={mode:'pinch',d:Math.hypot(a.x-b.x,a.y-b.y),vb:{...vb}};return;}
  const w=toWorld(ev);if(shapeEdit&&shapeDown(ev,w))return;const h=ev.target.closest('[data-h]');const g=shapeEdit?null:ev.target.closest('[data-id]');
  if(h&&h.dataset.h==='seat'){drag={mode:'seat',it:{},start:w};return;}
  if(h&&sel()){const it=sel();drag={mode:h.dataset.h,it,start:w,orig:{...it},rig:grabRig(it)};return;}
  if(g){const id=g.dataset.id;if(selId!==id){selId=id;renderAll();showInspTab('item');}
    const it=sel();drag={mode:it.lock?'pan':'move',it,start:w,orig:{x:it.x,y:it.y,z:+it.z||0},rig:grabRig(it),sx:ev.clientX,sy:ev.clientY,vb:{...vb},moved:false};return;}
  drag={mode:'pan',sx:ev.clientX,sy:ev.clientY,vb:{...vb},moved:false,bg:true};
});
svg.addEventListener('pointermove',ev=>{
  if(!pointers.has(ev.pointerId))return;pointers.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});if(!drag)return;
  if(drag.mode==='pinch'&&pointers.size>=2){const [a,b]=[...pointers.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);const f=d/drag.d;const r=svg.getBoundingClientRect();
    vb={...drag.vb};zoomAt(f,(a.x+b.x)/2-r.left,(a.y+b.y)/2-r.top);return;}
  if(drag.mode==='pan'){const r=svg.getBoundingClientRect();const dx=(ev.clientX-drag.sx)/r.width*drag.vb.w,dy=(ev.clientY-drag.sy)/r.height*drag.vb.h;if(Math.abs(ev.clientX-drag.sx)+Math.abs(ev.clientY-drag.sy)>3)drag.moved=true;vb={...drag.vb,x:drag.vb.x-dx,y:drag.vb.y-dy};renderSheet();return;}
  const w=toWorld(ev),it=drag.it;
  if(drag.mode==='pt'){shapeMove(w);return;}
  if(drag.mode==='seat'){plot.cam.x=r2(w.x);plot.cam.y=r2(w.y);drag.moved=true;renderSheet();return;}
  if(drag.mode==='aim'){it.ax=r2(snapV(w.x));if(mode==='front')it.az=r2(Math.max(0,-w.y-walkZ(it.ax,it.ay==null?it.y:it.ay)));else it.ay=r2(snapV(w.y));if(it.ay==null)it.ay=it.y;drag.moved=true;renderSheet();syncInspPos();return;}
  if(mode==='front'){if(drag.mode==='move'){const nx=r2(snapV(drag.orig.x+w.x-drag.start.x)),nz=r2(Math.max(0,snapV(drag.orig.z-(w.y-drag.start.y))));if(nx!==it.x||(isHung(it)&&nz!==it.z)){it.x=nx;if(isHung(it))it.z=nz;drag.moved=true;carry(it,drag.rig.from,drag.rig.list);renderSheet();syncInspPos();}}return;}
  if(drag.mode==='move'){const nx=snapV(drag.orig.x+w.x-drag.start.x),ny=snapV(drag.orig.y+w.y-drag.start.y);if(nx!==it.x||ny!==it.y){it.x=r2(nx);it.y=r2(ny);drag.moved=true;carry(it,drag.rig.from,drag.rig.list);renderSheet();syncInspPos();}}
  else if(drag.mode==='rot'){let a=Math.atan2(w.x-it.x,-(w.y-it.y))*180/Math.PI;if(!ev.shiftKey)a=Math.round(a/15)*15;a=((Math.round(a)%360)+540)%360-180;it.rot=a;drag.moved=true;carry(it,drag.rig.from,drag.rig.list);renderSheet();syncInspPos();}
  else if(drag.mode==='size'){const a=-it.rot*Math.PI/180,dx=w.x-it.x,dy=w.y-it.y;const lx=dx*Math.cos(a)-dy*Math.sin(a),ly=dx*Math.sin(a)+dy*Math.cos(a);
    const kpad=6/pxPerCm()/100;let nw=Math.max(.08,2*Math.abs(lx)-2*kpad),nh=Math.max(.05,2*Math.abs(ly)-2*kpad);
    const def=TYPES[it.t];if(['mic','wmic','pmic','drum','hh','cym','throne','power'].includes(def.shape)||ev.shiftKey){const k=Math.max(nw/drag.orig.w,nh/drag.orig.h);nw=drag.orig.w*k;nh=drag.orig.h*k;}
    const s=plot.grid.snap>0?Math.min(plot.grid.snap,.05):0;if(s){nw=Math.max(s,Math.round(nw/s)*s);nh=Math.max(s,Math.round(nh/s)*s);}
    it.w=r2(nw);it.h=r2(nh);drag.moved=true;renderSheet();syncInspPos();}
});
function endPointer(ev){pointers.delete(ev.pointerId);if(!drag)return;if(drag.mode==='pinch'){if(pointers.size<2)drag=null;return;}
  if(drag.bg&&!drag.moved&&selId){selId=null;renderAll();showInspTab('plot');}
  if(drag.moved&&drag.mode!=='pan'){if(drag.mode==='move'&&mode==='plan'){const tr=snapToRig(drag.it);if(tr)toast('Hung on '+(tr.label||'truss')+'.');}commit();renderSheet();renderLists();renderInspector();}
  drag=null;}
svg.addEventListener('pointerup',endPointer);svg.addEventListener('pointercancel',endPointer);
svg.addEventListener('wheel',ev=>{ev.preventDefault();const r=svg.getBoundingClientRect();const f=Math.exp(-ev.deltaY*(ev.ctrlKey?.01:.0018));zoomAt(f,ev.clientX-r.left,ev.clientY-r.top);},{passive:false});
$('#zoomIn').onclick=()=>zoomAt(1.25);$('#zoomOut').onclick=()=>zoomAt(.8);$('#zoomFit').onclick=fit;

document.addEventListener('keydown',ev=>{
  const tag=(ev.target.tagName||'').toLowerCase();if(['input','textarea','select'].includes(tag))return;
  const mod=ev.ctrlKey||ev.metaKey;
  if(mod&&ev.key.toLowerCase()==='z'){ev.preventDefault();ev.shiftKey?redo():undo();return;}
  if(mod&&ev.key.toLowerCase()==='y'){ev.preventDefault();redo();return;}
  if(mod&&ev.key.toLowerCase()==='s'){ev.preventDefault();savePlot();return;}
  if($('#ov')||mode==='rider')return;
  if(shapeEdit&&(ev.key==='Delete'||ev.key==='Backspace')){ev.preventDefault();shapeDel();return;}
  if(shapeEdit&&ev.key==='Escape'){setShapeEdit(null);return;}
  if(mode==='3d'&&V3&&(!sel()||V3.isLook())&&V3.key(ev)){ev.preventDefault();return;}
  const it=sel();if(!it)return;const rg=grabRig(it);
  if(mod&&ev.key.toLowerCase()==='d'){ev.preventDefault();duplicate();return;}
  if(ev.key==='Delete'||ev.key==='Backspace'){ev.preventDefault();removeSel();return;}
  if(ev.key==='Escape'){selId=null;renderAll();showInspTab('plot');return;}
  if(it.lock)return;
  if(ev.key==='r'||ev.key==='R'){it.rot=((it.rot+(ev.shiftKey?-15:15))+540)%360-180;carry(it,rg.from,rg.list);commit();renderSheet();renderInspector();return;}
  const st=ev.shiftKey?.5:(plot.grid.snap||.05);const mv={ArrowLeft:[-st,0],ArrowRight:[st,0],ArrowUp:[0,-st],ArrowDown:[0,st]}[ev.key];
  if(mv){ev.preventDefault();it.x=r2(it.x+mv[0]);if(mode==='front'){if(isHung(it))it.z=r2(Math.max(0,(+it.z||0)-mv[1]));}else it.y=r2(it.y+mv[1]);carry(it,rg.from,rg.list);commit();renderSheet();syncInspPos();}
});

/* ---------- Actions ---------- */
function addItem(t){const b=SB(),R=polyBounds(roomPoly());const c=mode==='plan'?{x:(vb.x+vb.w/2)/100,y:(vb.y+vb.h/2)/100}:{x:(b.x0+b.x1)/2,y:(b.y0+b.y1)/2};
  let x=clamp(c.x,R.x0,R.x1),y=clamp(c.y,R.y0,R.y1);
  const n=plot.items.filter(i=>Math.abs(i.x-x)<.05&&Math.abs(i.y-y)<.05).length;x+=n*.3;y+=n*.3;
  const it=mk(t,r2(snapV(x)),r2(snapV(y)));if(it.z>0){const top=ceilH();if(it.z>top-.3)it.z=r2(Math.max(1,top-.5));}
  if(TYPES[t].light){if(it.mount==='Floor')setAim(it,'back');else if(gearKind(it)==='blinder')setAim(it,'aud');else setAim(it,'centre');snapToRig(it);}
  if(TYPES[t].input){const same=plot.items.filter(i=>i.t===t).length;if(same)it.label=TYPES[t].label+' '+(same+1);}
  const back=TYPES[t].back||['riser','zone','tent'].includes(TYPES[t].shape);if(back)plot.items.unshift(it);else plot.items.push(it);
  selId=it.id;commit();renderAll();showInspTab('item');toast(TYPES[t].name+(TYPES[t].light&&it.mount!=='Floor'?' added. Drop it on a truss to hang it, then drag the target to aim it.':' added. Drag it into place.'));}
function duplicate(){const it=sel();if(!it)return;const c=Object.assign({},it,{id:uid(),x:r2(it.x+(isLight(it)?.5:.3)),y:r2(it.y+(isLight(it)?0:.3))},isLight(it)?{ax:it.ax==null?null:r2(it.ax+.5),unit:'',addr:''}:{});const idx=plot.items.indexOf(it);plot.items.splice(idx+1,0,c);selId=c.id;commit();renderAll();}
function removeSel(){const it=sel();if(!it)return;plot.items=plot.items.filter(i=>i!==it);selId=null;commit();renderAll();showInspTab('plot');toast('Removed. Undo with Ctrl+Z.');}
function reorder(dir){const it=sel();if(!it)return;const a=plot.items;const i=a.indexOf(it);a.splice(i,1);if(dir==='front')a.push(it);else if(dir==='back')a.unshift(it);commit();renderSheet();}

/* ---------- Header ---------- */
function renderHeader(){const n=$('#plotName');if(document.activeElement!==n)n.value=plot.name;
  $('#venueIn').setAttribute('aria-pressed',plot.venue==='indoor');$('#venueOut').setAttribute('aria-pressed',plot.venue==='outdoor');}
$('#plotName').addEventListener('input',e=>{plot.name=e.target.value;renderSheet();});
$('#plotName').addEventListener('change',()=>commit());
function setVenue(v){if(plot.venue===v)return;const b=blankPlot(v);plot.venue=v;plot.env.canopy=b.env.canopy;
  if(v==='outdoor'){plot.env.surround=Math.max(plot.env.surround,b.env.surround);plot.env.behind=Math.max(plot.env.behind,b.env.behind);plot.env.audience=Math.max(plot.env.audience,b.env.audience);if(plot.env.audienceLabel==='Audience')plot.env.audienceLabel='Audience field';}
  else if(plot.env.audienceLabel==='Audience field')plot.env.audienceLabel='Audience';
  commit();renderAll();fit();}
$('#venueIn').onclick=()=>setVenue('indoor');$('#venueOut').onclick=()=>setVenue('outdoor');
$('#undoBtn').onclick=undo;$('#redoBtn').onclick=redo;
function updateStatus(){$('#status').textContent=draftFull&&dirty?'Not kept: storage is full':dirty?'Unsaved changes':(lastSaved?'Saved':'');}

/* ---------- Palette ---------- */
function palIcon(t){const d=TYPES[t];const it=mk(t,0,0);const W=it.w*100,H=it.h*100;const ext=Math.max(W,H)*.62+8;
  const rot=d.dir&&d.shape!=='person'?0:0;
  return `<svg viewBox="${-ext*1.45} ${-ext} ${ext*2.9} ${ext*2}" aria-hidden="true"><g transform="rotate(${rot})">${shapeSVG(it,d)}</g></svg>`;}
function renderPalette(){palHead();const q=$('#palSearch').value.trim().toLowerCase(),all=Object.values(TYPES).filter(d=>!d.hidden),hit=d=>!q||[d.name,d.cat,d.make].some(t=>String(t||'').toLowerCase().includes(q));
  const cats=(L,by)=>CATS.map(c=>{const list=L.filter(d=>d.cat===c&&hit(d));if(by)list.sort((a,b)=>chNum(a.ch||a.mix)-chNum(b.ch||b.mix)||0);return list.length?`<section class="cat"><h3>${esc(c)}</h3><div class="items">${list.map(d=>`<button type="button" class="pal" data-add="${d.key}" title="Add ${esc([d.name,d.make,d.ch&&'channel '+d.ch,d.mix&&'mix '+d.mix].filter(Boolean).join(', '))}">${palIcon(d.key)}<span>${d.rider&&d.ch?`<b>${esc(d.ch)}</b> `:''}${esc(d.name)}</span>${palTag(d)}</button>`).join('')}</div></section>`:'';}).join('');
  const mine=palShow?cats(all.filter(d=>d.rider===palShow),true):'',rest=!palShow||q?cats(all.filter(d=>palShow?d.rider!==palShow:!d.rider||q)):'';
  $('#palCats').innerHTML=(palShow&&!q?'<p class="note" id="rpSum"></p>':'')+mine+rest||'<p class="note">No gear matches that search.</p>';palCounts();}
$('#palCats').addEventListener('click',e=>{const b=e.target.closest('[data-add]');if(b)addItem(b.dataset.add);});
$('#palSearch').addEventListener('input',renderPalette);

/* ---------- Inspector ---------- */
let inspTab='plot';
function showInspTab(t){inspTab=t;$('#tabItem').setAttribute('aria-selected',t==='item');$('#tabPlot').setAttribute('aria-selected',t==='plot');$('#tabAbout').setAttribute('aria-selected',t==='about');renderInspector();}
$('#tabItem').onclick=()=>showInspTab('item');$('#tabPlot').onclick=()=>showInspTab('plot');$('#tabAbout').onclick=()=>showInspTab('about');
const num=(id,label,val,step,min)=>`<div class="field"><label for="${id}">${label}</label><input type="number" id="${id}" value="${val}" step="${step||.1}" ${min!=null?`min="${min}"`:''}></div>`;
const txt=(id,label,val,ph)=>`<div class="field"><label for="${id}">${label}</label><input type="text" id="${id}" value="${esc(val)}" ${ph?`placeholder="${esc(ph)}"`:''}></div>`;
const chk=(id,label,val)=>`<label class="check"><input type="checkbox" id="${id}" ${val?'checked':''}> ${label}</label>`;
function selOpts(opts,v){return opts.map(o=>{const [val,l]=Array.isArray(o)?o:[o,o||'—'];return `<option value="${esc(val)}" ${String(val)===String(v)?'selected':''}>${esc(l)}</option>`;}).join('');}
function renderInspector(){
  const body=$('#inspBody');const f=U();
  if(inspTab==='about'){body.innerHTML=`<div class="form">${aboutHTML()}</div>`;wireAbout(body);return;}
  if(inspTab==='item'){const it=sel();
    if(!it){body.innerHTML=`<div class="form"><p class="note">Nothing selected. Click an item on the plot to edit it, or add gear from the palette.</p><p class="note"><span class="kbd">R</span> rotate 15° · <span class="kbd">Shift</span>+<span class="kbd">R</span> back · arrows nudge · <span class="kbd">Ctrl</span>+<span class="kbd">D</span> duplicate · <span class="kbd">Del</span> remove</p></div>`;return;}
    const d=TYPES[it.t];
    let h=`<div class="form"><div class="typechip"><span class="dot" style="background:${esc(it.color||d.color)}"></span>${esc(d.name)} · ${esc(d.cat)}</div>`;
    h+=txt('iLabel','Label',it.label);
    if(d.input)h+=`<div class="row2">${txt('iCh','Channel',it.ch,d.stereo?'e.g. 7/8':'e.g. 12')}<div class="field"><label for="iStand">Stand / mount</label><select id="iStand">${selOpts(STANDS,it.stand)}</select></div></div>${chk('iP48','Phantom power (48 V)',it.p48)}`;
    if(d.monitor)h+=txt('iMix','Monitor mix / bus',it.mix,'e.g. 1 or Bus 6');
    if(d.shape==='pews'||d.shape==='seats')h+=num('iGap','Row spacing, front to front ('+plot.units+')',r2((it.gap||.9)*f),.05,.5);
    if(d.shape==='stairs')h+=`<div class="row2">${num('iCount','Number of steps',it.count||3,1,1)}<div class="field"><label for="iRails">Handrails</label><select id="iRails">${selOpts([['','None'],['left','Left side'],['right','Right side'],['both','Both sides'],['center','Centre']],it.rails||'')}</select></div></div>`;
    if(d.shape==='deck'||d.shape==='riser')h+=txt('iElev','Height / level (printed on plot)',it.elev||'','e.g. 0.4 m or +2 steps');
    if(d.light)h+=lightFields(it,d);
    if(d.shape==='deck'||d.shape==='riser')h+='';
    h+=`<div class="field"><label for="iNotes">Notes</label><textarea id="iNotes" placeholder="Model, height, who it's for…">${esc(it.notes)}</textarea></div>`;
    h+=`<h4>Position &amp; size (${plot.units})</h4><div class="row2">${num('iX','Across from stage right edge',r2(it.x*f),.1)}${num('iY','Back from upstage edge',r2(it.y*f),.1)}</div>`;
    h+=`<div class="row2">${num('iW','Width',r2(it.w*f),.05,.05)}${num('iH','Depth',r2(it.h*f),.05,.05)}</div>`;
    calcHeights();const autoH=['deck','ramp','stairs'].includes(d.shape)||(d.shape==='riser'&&it.elev);
    if(!FLAT.includes(d.shape))h+=`<div class="row2">${num('iTall','Height of item',r2((autoH&&!(it.tall>0)?zOf(it).z1-zOf(it).z0:tallOf(it))*f),.05,.01)}${isHung(it)?num('iZ',d.light?'Trim height (off floor)':'Bottom edge off floor',r2((+it.z||0)*f),.1,0):num('iLift','Raised above surface',r2((it.lift||0)*f),.05,0)}</div>`;
    if(!d.light||d.linear)h+=`<div class="field"><label for="iRot">Rotation (°)${d.dir?' · arrow shows the front':''}</label><div class="range"><input type="range" id="iRotR" min="-180" max="180" step="5" value="${it.rot}" aria-label="Rotation"><input type="number" id="iRot" value="${it.rot}" step="5"></div></div>`;
    h+=`<div class="field"><span class="lbl">${d.light?'Symbol colour':'Colour'}</span><div class="swatches">${SWATCHES.map(c=>`<button type="button" class="sw" data-sw="${c}" aria-pressed="${(it.color||'')===c}" title="${c?c:'Default'}" aria-label="${c?'Colour '+c:'Default colour'}" style="background:${c||d.color};${c?'':'background-image:linear-gradient(135deg,transparent 45%,#fff 45%,#fff 55%,transparent 55%)'}"></button>`).join('')}<input type="color" id="iCol" value="${esc(it.color||d.color)}" aria-label="Pick any colour" title="Pick any colour"></div></div>`;
    h+=`<div class="row2">${chk('iShow','Show label',it.showLabel!==false)}${chk('iLock','Lock in place',it.lock)}</div>`;
    h+=`<div class="group"><button class="btn" type="button" id="iDup">Duplicate</button><button class="btn" type="button" id="iFront">To front</button><button class="btn" type="button" id="iBack">To back</button><button class="btn danger" type="button" id="iDel">Remove</button><button class="btn" type="button" id="iLib">Save to gear library</button></div></div>`;
    body.innerHTML=h;
    const bind=(id,fn,ev)=>{const el=$('#'+id);if(!el)return;el.addEventListener(ev||'input',()=>{fn(el);renderSheet();});el.addEventListener('change',()=>{commit();renderLists();});};
    bind('iLabel',e=>{it.label=e.value;});bind('iCh',e=>{it.ch=e.value.trim();});bind('iMix',e=>{it.mix=e.value.trim();});bind('iNotes',e=>{it.notes=e.value;});
    bind('iStand',e=>{it.stand=e.value;},'change');bind('iP48',e=>{it.p48=e.checked;},'change');
    const rig=fn=>e=>{const g=grabRig(it);fn(e);carry(it,g.from,g.list);};const nv=e=>parseFloat(e.value);
    bind('iX',rig(e=>{if(!isNaN(nv(e)))it.x=r2(nv(e)/f);}));bind('iY',rig(e=>{if(!isNaN(nv(e)))it.y=r2(nv(e)/f);}));bind('iZ',rig(e=>{if(nv(e)>=0)it.z=r2(nv(e)/f);}));bind('iLift',e=>{if(nv(e)>=0)it.lift=r2(nv(e)/f);});bind('iTall',e=>{if(nv(e)>0){it.tall=r2(nv(e)/f);if(d.shape==='deck'||d.shape==='riser')it.elev=e.value+' '+plot.units;}});bind('iCol',e=>{it.color=e.value;});if(d.light)bindLight(it,d,bind);$('#iLib').onclick=()=>gearEditor(null,it);
    bind('iW',e=>{const v=parseFloat(e.value);if(v>0)it.w=r2(v/f);});bind('iH',e=>{const v=parseFloat(e.value);if(v>0)it.h=r2(v/f);});
    bind('iRot',e=>{const v=parseFloat(e.value);if(!isNaN(v)){it.rot=v;$('#iRotR').value=v;}});bind('iRotR',rig(e=>{it.rot=parseFloat(e.value);$('#iRot').value=it.rot;}));
    bind('iRails',e=>{it.rails=e.value;},'change');bind('iElev',e=>{it.elev=e.value;if(d.shape==='deck'||d.shape==='riser')it.tall=0;});bind('iGap',e=>{const v=parseFloat(e.value);if(v>=.4)it.gap=r2(v/f);});bind('iCount',e=>{const v=parseInt(e.value,10);if(v>=1&&v<=30)it.count=v;});
    bind('iShow',e=>{it.showLabel=e.checked;},'change');bind('iLock',e=>{it.lock=e.checked;},'change');
    body.querySelectorAll('[data-sw]').forEach(b=>b.onclick=()=>{it.color=b.dataset.sw;commit();renderSheet();renderInspector();renderLists();});
    $('#iDup').onclick=duplicate;$('#iDel').onclick=removeSel;$('#iFront').onclick=()=>reorder('front');$('#iBack').onclick=()=>reorder('back');
    return;}
  plotSettings(body,f);
}
function syncInspPos(){const it=sel();if(!it||inspTab!=='item')return;const f=U();const set=(id,v)=>{const el=$('#'+id);if(el&&document.activeElement!==el)el.value=v;};
  set('iX',r2(it.x*f));set('iY',r2(it.y*f));set('iW',r2(it.w*f));set('iH',r2(it.h*f));set('iRot',it.rot);set('iRotR',it.rot);set('iZ',r2((+it.z||0)*f));set('iAx',r2((it.ax==null?it.x:it.ax)*f));set('iAy',r2((it.ay==null?it.y:it.ay)*f));set('iAz',r2((it.az||0)*f));}

/* ---------- Lists ---------- */
let listTab='inputs';
function chNum(c){const m=String(c||'').match(/\d+/);return m?parseInt(m[0],10):Infinity;}
function inputRows(){return plot.items.filter(i=>TYPES[i.t].input).map((it,idx)=>({it,idx})).sort((a,b)=>chNum(a.it.ch)-chNum(b.it.ch)||a.idx-b.idx).map(r=>r.it);}
function monRows(){return plot.items.filter(i=>TYPES[i.t].monitor).sort((a,b)=>chNum(a.mix)-chNum(b.mix));}
function renderLists(){
  $('#tabLx').setAttribute('aria-selected',listTab==='lx');$('#autoLx').hidden=listTab!=='lx';if(listTab==='lx'){$('#tabInputs').setAttribute('aria-selected',false);$('#tabMons').setAttribute('aria-selected',false);$('#autoNum').hidden=true;renderLx();return;}
  $('#tabInputs').setAttribute('aria-selected',listTab==='inputs');$('#tabMons').setAttribute('aria-selected',listTab==='mons');$('#autoNum').hidden=listTab!=='inputs';
  const body=$('#listBody');
  if(listTab==='inputs'){const rows=inputRows();
    if(!rows.length){body.innerHTML='<p class="empty">No inputs yet. Add mics, DIs or playback from the palette and they will appear here.</p>';return;}
    body.innerHTML=`<table><thead><tr><th>Ch</th><th>Source</th><th>Type</th><th>Stand / mount</th><th>48 V</th><th>Notes</th></tr></thead><tbody>${rows.map(it=>{const d=TYPES[it.t];return `<tr data-row="${it.id}" class="${it.id===selId?'sel':''}"><td class="ch"><input type="text" data-f="ch" value="${esc(it.ch)}" aria-label="Channel for ${esc(it.label)}" placeholder="—"></td><td><input type="text" data-f="label" value="${esc(it.label)}" aria-label="Source name"></td><td><span class="typechip"><span class="dot" style="background:${esc(it.color||d.color)}"></span>${esc(typeName(d))}</span></td><td><select data-f="stand" aria-label="Stand">${selOpts(STANDS,it.stand)}</select></td><td><input type="checkbox" data-f="p48" ${it.p48?'checked':''} aria-label="Phantom power"></td><td><input type="text" data-f="notes" value="${esc(it.notes)}" aria-label="Notes"></td></tr>`;}).join('')}</tbody></table>`;}
  else{const rows=monRows();
    if(!rows.length){body.innerHTML='<p class="empty">No monitors yet. Add wedges, IEMs or fills and give each a mix number.</p>';return;}
    body.innerHTML=`<table><thead><tr><th>Mix</th><th>Monitor</th><th>Type</th><th>Notes</th></tr></thead><tbody>${rows.map(it=>{const d=TYPES[it.t];return `<tr data-row="${it.id}" class="${it.id===selId?'sel':''}"><td class="ch"><input type="text" data-f="mix" value="${esc(it.mix)}" aria-label="Mix for ${esc(it.label)}" placeholder="—"></td><td><input type="text" data-f="label" value="${esc(it.label)}" aria-label="Monitor name"></td><td><span class="typechip"><span class="dot" style="background:${esc(it.color||d.color)}"></span>${esc(typeName(d))}</span></td><td><input type="text" data-f="notes" value="${esc(it.notes)}" aria-label="Notes"></td></tr>`;}).join('')}</tbody></table>`;}
}
$('#listBody').addEventListener('input',e=>{const f=e.target.dataset.f;if(!f)return;const it=plot.items.find(i=>i.id===e.target.closest('[data-row]').dataset.row);if(!it)return;
  if(LXF.includes(f)){lxEdit(it,f,e.target);renderSheet();return;}
  if(f==='p48')it.p48=e.target.checked;else it[f]=e.target.type==='text'&&f!=='notes'&&f!=='label'?e.target.value.trim():e.target.value;renderSheet();if(selId===it.id&&inspTab==='item'){const map={ch:'iCh',label:'iLabel',mix:'iMix',notes:'iNotes'};const el=map[f]&&$('#'+map[f]);if(el)el.value=it[f];}});
$('#listBody').addEventListener('change',e=>{if(e.target.dataset.f){const it=plot.items.find(i=>i.id===e.target.closest('[data-row]').dataset.row);if(it&&e.target.dataset.f==='stand')it.stand=e.target.value;commit();if(['ch','mix','unit','addr','uni','dmx'].includes(e.target.dataset.f))renderLists();if(inspTab==='item')renderInspector();}});
$('#listBody').addEventListener('focusin',e=>{const r=e.target.closest('[data-row]');if(r&&selId!==r.dataset.row){selId=r.dataset.row;renderSheet();document.querySelectorAll('#listBody tr').forEach(t=>t.classList.toggle('sel',t.dataset.row===selId));if(inspTab==='item')renderInspector();}});
$('#tabInputs').onclick=()=>{listTab='inputs';renderLists();};$('#tabMons').onclick=()=>{listTab='mons';renderLists();};
$('#autoNum').onclick=()=>{const used=new Set();plot.items.forEach(i=>{if(TYPES[i.t].input&&i.ch)String(i.ch).split(/[\/,\-– ]+/).forEach(n=>{const v=parseInt(n,10);if(v)used.add(v);});});
  let n=1;const next=()=>{while(used.has(n))n++;used.add(n);return n;};let count=0;
  const todo=plot.items.filter(i=>TYPES[i.t].input&&!i.ch).sort((a,b)=>a.y-b.y||a.x-b.x);
  for(const it of todo){if(TYPES[it.t].stereo){const a=next(),b=next();it.ch=a+'/'+b;}else it.ch=String(next());count++;}
  if(!count){toast('Every input already has a channel.');return;}commit();renderAll();toast(count+' input'+(count>1?'s':'')+' numbered. Change any number in the list.');};
function listText(){const rows=inputRows();let t=`${plot.name}${plot.event?' — '+plot.event:''}${plot.date?' — '+plot.date:''}\n\nINPUTS\nCh\tSource\tType\tStand\t48V\tNotes\n`;
  t+=rows.map(i=>[i.ch||'—',i.label,typeName(TYPES[i.t]),i.stand||'',i.p48?'48V':'',i.notes||''].join('\t')).join('\n');
  const m=monRows();if(m.length)t+='\n\nMONITORS\nMix\tMonitor\tType\tNotes\n'+m.map(i=>[i.mix||'—',i.label,typeName(TYPES[i.t]),i.notes||''].join('\t')).join('\n');
  const l=lxRows();if(l.length)t+='\n\nLIGHTING\n'+LXH.join('\t')+'\n'+l.map(i=>lxCells(i).join('\t')).join('\n');return t;}
$('#copyList').onclick=async()=>{const t=listText();try{await navigator.clipboard.writeText(t);toast('Lists copied. Paste them into a message or sheet.');}catch(e){openModal('Copy the lists',`<p class="note">Your browser blocked copying. Select the text below and copy it.</p><textarea id="copyArea" style="width:100%;min-height:260px;font-family:var(--f-mono);font-size:12px;border:1px solid var(--line);border-radius:6px;padding:8px;background:var(--panel-2)">${esc(t)}</textarea>`);const a=$('#copyArea');a.focus();a.select();}};

/* ---------- Modals & toast ---------- */
let toastT=0;function toast(m){const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>t.hidden=true,2600);}
function openModal(title,html){$('#modalRoot').innerHTML=`<div class="overlay" id="ov"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="mTitle"><header><h2 id="mTitle">${esc(title)}</h2><button class="btn" type="button" id="mClose">Close</button></header><div class="body" id="mBody">${html}</div></div></div>`;
  $('#mClose').onclick=closeModal;$('#ov').addEventListener('pointerdown',e=>{if(e.target.id==='ov')closeModal();});$('#mClose').focus();}
function closeModal(){$('#modalRoot').innerHTML='';}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#ov'))closeModal();});

const lockup=()=>`<div class="lockA"><img class="mlogo" src="${$('.brand .mlogo').src}" alt="MSP"><i class="vbar"></i><div class="aw"><b>STAGE<em>M</em></b><span>Plot ’em. Light ’em. Stage ’em.</span></div></div>`;
$('#newBtn').onclick=()=>{openModal('Start a new plot',`${lockup()}<p class="note">Pick a starting point. ${dirty?'<b>The current plot has unsaved changes.</b> Save it first if you want to keep it.':''}</p><div class="cards">${Object.entries(TEMPLATES).map(([k,t])=>`<button type="button" class="tcard" data-tpl="${k}"><b>${esc(t.name)}</b><span>${esc(t.desc)}</span></button>`).join('')}</div>`);
  $('#mBody').addEventListener('click',e=>{const b=e.target.closest('[data-tpl]');if(!b)return;const p=TEMPLATES[b.dataset.tpl].make();lastSaved='';dirty=true;setPlot(p);updateStatus();closeModal();showInspTab('plot');toast('New plot started from '+TEMPLATES[b.dataset.tpl].name+'.');});};

/* ---------- Library (shared db, browser fallback) ---------- */
let db=null,libDocs=[],libUnsub=null;
async function initDb(){try{if(!window.claude||!window.claude.use)return;db=await window.claude.use('db');}catch(e){db=null;}
  if(db){try{libUnsub=db.collection('plots').orderBy('updatedAt','desc').limit(500).onSnapshot(s=>{libDocs=s.docs.map(d=>Object.assign({id:d.id},d.data()));if($('#libList'))renderLib();},()=>{});}catch(e){}}
  updateStatus();}
/* If the stored library can't be read it is set aside, never written over. null: it could not even be set aside. */
function readLib(){const s=lsGet(LS_LIB);if(!s)return [];let l=null;try{l=JSON.parse(s);}catch(e){}const good=Array.isArray(l)?l.filter(d=>d&&typeof d==='object'&&d.id&&d.plot):[];if(Array.isArray(l)&&good.length===l.length)return l;
  if(lsGet(LS_BAD)!==s){const old=lsGet(LS_BAD);if(!lsSet(LS_BAD,old?old+'\n'+s:s)){lsDel(LS_LIB);if(!lsSet(LS_BAD,old?old+'\n'+s:s)){lsSet(LS_LIB,s);return null;}}}
  lsSet(LS_LIB,JSON.stringify(good));return good;}
const localLib=()=>readLib()||[];
function notSaved(why){openModal('Not saved',`<p class="note"><b>${why}</b></p><p class="note">Save this plot as a file to be safe. You can open it again from Import/Export. To make room, delete plots you no longer need from the library.</p><div class="group"><button class="btn primary" type="button" id="nsFile">Save as a file</button><button class="btn" type="button" id="nsLib">Open the library</button></div>`);$('#nsFile').onclick=()=>exportJSON();$('#nsLib').onclick=()=>$('#libBtn').click();}
async function savePlot(){const s=snapshot();const p=JSON.parse(s);const doc={name:p.name||'Untitled plot',venue:p.venue,event:p.event||'',date:p.date||'',items:p.items.length,updatedAt:Date.now(),plot:p};
  $('#saveBtn').disabled=true;
  try{if(db){await db.doc('plots/'+p.id).set(doc);toast('Saved to the shared library.');}
    else{const all=readLib();if(!all){notSaved('The plot library in this browser is damaged, and there is no room to set it aside.');return;}const l=all.filter(d=>d.id!==p.id);l.unshift(Object.assign({id:p.id},doc));if(!lsSet(LS_LIB,JSON.stringify(l))){notSaved('This browser’s storage is full, so the plot is not in your library.');return;}toast('Saved in this browser. Export a plot file to share it.');}
    lastSaved=s;dirty=false;}
  catch(e){toast(e&&e.code==='quota_exceeded'?'The library is full. Delete an old plot, then save again.':'Could not save. Check your connection and try again.');}
  finally{$('#saveBtn').disabled=false;updateStatus();}}
$('#saveBtn').onclick=savePlot;
function libEntries(){return db?libDocs:localLib();}
function renderLeft(){const el=$('#libLeft');if(!el)return;const L=leftovers(),bad=!!lsGet(LS_BAD);
  el.innerHTML=(L.length?`<p class="note"><b>Unsaved work from tabs that were closed</b></p>${L.map(o=>`<div class="libitem"><div style="min-width:0"><div class="name">${esc(o.plot.name||'Untitled plot')}</div><div class="meta">${o.plot.items.length} item${o.plot.items.length===1?'':'s'}</div></div><div class="group"><button class="btn" type="button" data-left="${esc(o.key)}">Open</button><button class="btn danger" type="button" data-toss="${esc(o.key)}">Discard</button></div></div>`).join('')}`:'')+(bad?'<p class="note">Some saved plots could not be read. They were set aside, not deleted. <button class="lnk" type="button" data-bad="1">Save them as a file</button></p>':'')+(L.length?'<p class="note"><b>Saved plots</b></p>':'');}
function renderLib(){renderLeft();const el=$('#libList');if(!el)return;const L=libEntries();
  if(!L.length){el.innerHTML='<p class="note">No saved plots yet. Press Save on any plot and it will be listed here.</p>';return;}
  el.innerHTML=L.map(d=>`<div class="libitem"><div style="min-width:0"><div class="name">${esc(d.name)}</div><div class="meta"><span class="pill ${d.venue==='outdoor'?'out':'in'}">${d.venue==='outdoor'?'Outdoor':'Indoor'}</span>${esc([d.event,d.date].filter(Boolean).join(' · '))}${d.updatedAt?' · saved '+new Date(d.updatedAt).toLocaleDateString():''}</div></div><div class="group"><button class="btn" type="button" data-open="${esc(d.id)}">Open</button><button class="btn" type="button" data-copy="${esc(d.id)}">Copy</button><button class="btn danger" type="button" data-del="${esc(d.id)}">Delete</button></div></div>`).join('');}
$('#libBtn').onclick=()=>{openModal('Plot library',`<p class="note">Saved plots are kept in this browser on this computer. To share one, use Import/Export → Plot file (JSON) and send the file; the other person opens it with Import/Export → Open a plot file.</p><div class="lib" id="libLeft"></div><div class="lib" id="libList"></div>`);renderLib();
  $('#libLeft').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.left){closeModal();openLeftover(b.dataset.left);}else if(b.dataset.bad)offer('stagem-damaged-library.txt',lsGet(LS_BAD)||'');
    else if(b.dataset.toss){if(!b.dataset.sure){b.dataset.sure='1';b.textContent='Confirm discard';return;}lsDel(b.dataset.toss);renderLib();}});
  $('#libList').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const L=libEntries();
    if(b.dataset.open){const d=L.find(x=>x.id===b.dataset.open);if(!d)return;if(!tryPlot(d.plot))return;lastSaved=snapshot();dirty=false;updateStatus();closeModal();showInspTab('plot');toast('Opened '+d.name+'.');}
    else if(b.dataset.copy){const d=L.find(x=>x.id===b.dataset.copy);if(!d)return;const p=JSON.parse(JSON.stringify(d.plot));p.id=uid();p.name=d.name+' (copy)';if(!tryPlot(p))return;lastSaved='';dirty=true;updateStatus();closeModal();toast('Copy opened. Save it to keep it.');}
    else if(b.dataset.del){if(b.dataset.confirm!=='1'){b.dataset.confirm='1';b.textContent='Confirm delete';setTimeout(()=>{if(b.isConnected){b.dataset.confirm='';b.textContent='Delete';}},4000);return;}
      const id=b.dataset.del;try{if(db)await db.doc('plots/'+id).delete();else{if(!lsSet(LS_LIB,JSON.stringify(localLib().filter(d=>d.id!==id))))throw 0;renderLib();}toast('Plot deleted.');}catch(err){toast('Could not delete. Try again.');}}});};

/* ---------- Export ---------- */
const fileBase=()=>(plot.name||'stage-plot').replace(/[^\w\- ]+/g,'').trim().replace(/\s+/g,'-')||'stage-plot';
async function offer(filename,data){try{const blob=data instanceof Blob?data:new Blob([data],{type:/\.json$/.test(filename)?'application/json':/\.csv$/.test(filename)?'text/csv':/\.pdf$/.test(filename)?'application/pdf':'application/octet-stream'});const u=URL.createObjectURL(blob);const a=document.createElement('a');a.href=u;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast('Downloaded '+filename+'.');}catch(e){toast('Could not save the file.');}}
function exportSVGString(pxW,view){const B=view==='front'?frontBounds():worldBounds();const pad=.4;const x=(B.x0-pad)*100,y=(B.y0-pad)*100,w=(B.x1-B.x0+2*pad)*100,h=(B.y1-B.y0+2*pad)*100;const pxH=Math.round(pxW*h/w);
  return {s:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${pxW}" height="${pxH}"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fbfbf8"/><style>${FONT_CSS}</style>${view==='front'?frontSVG(false):worldSVG(false)}</svg>`,w:pxW,h:pxH};}
function svgToImage(str){return new Promise((res,rej)=>{const img=new Image();img.onload=()=>res(img);img.onerror=rej;img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(str);});}
// Text as lines that fit in max pixels, so a list never loses the end of a name or note. A word wider than that is split.
function wrapLines(ctx,t,max){const out=[],wide=s=>ctx.measureText(s).width>max;for(const para of String(t).split(/\r?\n/)){let line='';
  for(const w of para.split(/\s+/)){if(!w)continue;if(line&&!wide(line+' '+w)){line+=' '+w;continue;}if(line)out.push(line);line=w;if(!wide(w))continue;
    // Doubles until it's too wide, then halves the gap, so a very long word costs a few measurements a line.
    const c=[...w];let i=0;for(;;){const fits=n=>!wide(c.slice(i,i+n).join('')),left=c.length-i;let lo=1,hi=2;while(hi<=left&&fits(hi)){lo=hi;hi*=2;}
      hi=Math.min(hi,left+1);while(hi-lo>1){const mid=(lo+hi)>>1;if(fits(mid))lo=mid;else hi=mid;}
      if(lo>=left){line=c.slice(i).join('');break;}out.push(c.slice(i,i+lo).join(''));i+=lo;}}
  if(line)out.push(line);}return out.length?out:[''];}

/* The lists on paper and in pictures: sections of rows that flow down columns (or pages) of a set height. */
const LIST_PX={font:24,small:22,title:34,row:40,line:29,titleH:58,gap:30},LIST_PT={font:9.5,small:9.5,title:17,row:18,line:12,titleH:27,gap:14};
function listSections(full){const D='—',ins=inputRows(),mons=monRows(),lx=lxRows(),out=[];
  if(ins.length)out.push({title:'INPUT LIST',head:['CH','SOURCE','STAND / MOUNT','48V','NOTES'],w:full?[50,220,160,54,600]:[110,310,220,80,364],rows:ins.map(i=>[i.ch||D,i.label,i.stand||'',i.p48?'48V':'',i.notes||''])});
  if(mons.length)out.push({title:'MONITOR MIXES',head:['MIX','MONITOR','TYPE','NOTES'],w:full?[50,220,214,600]:[110,310,220,444],rows:mons.map(i=>[i.mix||D,i.label,TYPES[i.t].name,i.notes||''])});
  if(lx.length&&full)out.push({title:'LIGHTING',lx:true,head:LXH,w:[60,190,190,90,90,130,70,90,60,90,70,240],rows:lx.map(lxCells)});
  else if(lx.length&&plot.view.lx)out.push({title:'LIGHTING',head:['UNIT','FIXTURE','TYPE','HEIGHT','COLOUR','DMX'],w:[110,270,270,130,190,114],rows:lx.map(i=>[i.unit||D,i.label,TYPES[i.t].name,i.mount==='Floor'?'Floor':fmtLen(+i.z||0),colName(gel(i)),i.addr?(i.uni||1)+'.'+i.addr:D])});
  return out;}
const listFont=(S,kind)=>kind==='title'?`700 ${S.title}px "Barlow Condensed", Arial Narrow, Arial, sans-serif`:kind==='head'?`600 ${S.small}px "Barlow Condensed", Arial, sans-serif`:kind==='mono'?`700 ${S.font}px "IBM Plex Mono", Menlo, monospace`:`500 ${S.font}px "Figtree", Arial, sans-serif`;
// Wraps every cell for a list W wide.
function measureLists(secs,W,S){const m=document.createElement('canvas').getContext('2d');return secs.map(s=>{const k=W/s.w.reduce((a,b)=>a+b),w=s.w.map(v=>v*k);let x=0;const at=w.map(v=>(x+=v)-v);
  const row=(r,head)=>{let n=1;const cells=r.map((t,i)=>{const hex=!head&&isHex(t)?t:'',dx=hex?S.font*1.4:0,kind=head?'head':i||s.lx?'text':'mono';m.font=listFont(S,kind);const L=wrapLines(m,colName(t),w[i]-S.font/2-dx);n=Math.max(n,L.length);return {L,hex,dx,kind,x:at[i]};});return {cells,n};};
  return {title:s.title,head:row(s.head,true),rows:s.rows.map(r=>row(r))};});}
// Shares the rows over columns H high. A row stays whole unless it's taller than a column. A new column always takes
// at least one line, so this ends even when H is too low for that.
function flowLists(secs,H,S){const cols=[[]];let y=0;const tall=n=>S.row+(n-1)*S.line,put=(r,from,to)=>{cols[cols.length-1].push({r,from,to,y});y+=tall(to-from);},next=()=>{cols.push([]);y=0;};
  for(const s of secs){const top=S.titleH+tall(s.head.n),open=more=>{cols[cols.length-1].push({title:s.title+(more?' (CONTINUED)':''),y});y+=S.titleH;put(s.head,0,s.head.n);};
    if(y){y+=S.gap;if(y+top+tall(Math.min(3,s.rows[0].n))>H)next();}open();
    for(const r of s.rows){let from=0,fresh=false;for(;;){let room=Math.floor((H-y-S.row)/S.line)+1;if(fresh)room=Math.max(1,room);if(r.n-from<=room){put(r,from,r.n);break;}
      if(fresh||(tall(r.n)>H-top&&room>=3)){put(r,from,from+room);from+=room;}next();open(true);fresh=true;}}}
  return {cols,h:cols.length>1?H:y};}
function drawLists(ctx,col,x0,y0,W,S){for(const o of col){const y=y0+o.y;if(o.title){ctx.fillStyle='#1d2433';ctx.font=listFont(S,'title');ctx.fillText(o.title,x0,y+S.title*.9);continue;}
    const head=o.r.cells[0].kind==='head',base=y+S.row*.65;for(const c of o.r.cells){ctx.font=listFont(S,c.kind);if(c.hex&&!o.from){const q=S.font;ctx.fillStyle=c.hex;ctx.fillRect(x0+c.x,base-q*.85,q,q);ctx.strokeStyle='#666';ctx.lineWidth=q/15;ctx.strokeRect(x0+c.x,base-q*.85,q,q);}
      ctx.fillStyle=head?'#56616e':'#1d2433';c.L.slice(o.from,o.to).forEach((t,k)=>ctx.fillText(t,x0+c.x+c.dx,base+k*S.line));}
    ctx.strokeStyle='#e1e5ea';ctx.lineWidth=S.row/27;const e=y+S.row*.875+(o.to-o.from-1)*S.line;ctx.beginPath();ctx.moveTo(x0,e);ctx.lineTo(x0+W,e);ctx.stroke();}}
// The top view with its lists beside it, in as many columns as they need. A shallow stage gets a taller picture, so the columns aren't tiny. one: only if they fit in one column, drawn z times larger.
// c.left says that the lists were left out because there's too much for one picture.
async function composeCanvas(view,withList,plotW,one,z){view=view||'plan';plotW=plotW||2400;z=z||1;const {s,w,h}=exportSVGString(plotW,view);const img=await svgToImage(s);
  const secs=withList?listSections():[],lw=1180,pad=48,W=lw-pad*2,fits=(n,H)=>w+n*lw*z<=16000&&(w+n*lw*z)*H<=64e6;let F=null,cw=w,ch=h;
  if(secs.length){try{await document.fonts.ready;}catch(e){}const M=measureLists(secs,W,LIST_PX);
    for(let H=Math.max(h,900*z);H<=16000&&!F;H*=1.25){const f=flowLists(M,H/z-pad*2,LIST_PX);if(one&&f.cols.length>1)break;if(fits(f.cols.length,H)){F=f;ch=Math.round(H);cw=w+Math.ceil(f.cols.length*lw*z);}}}
  const cv=document.createElement('canvas'),ctx=cv.getContext('2d');
  const paint=()=>{cv.width=cw;cv.height=ch;ctx.fillStyle='#fbfbf8';ctx.fillRect(0,0,cw,ch);ctx.drawImage(img,0,0,w,h);
    if(F){ctx.save();ctx.translate(w,0);ctx.scale(z,z);F.cols.forEach((c,i)=>{const x=i*lw;ctx.strokeStyle='#c9cfd6';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+4,24);ctx.lineTo(x+4,ch/z-24);ctx.stroke();drawLists(ctx,c,x+pad,pad,W,LIST_PX);});ctx.restore();}
    return ctx.getImageData(0,0,1,1).data[3]===255;}; // a picture too big for the device stays empty
  if(!paint()){if(!F)throw Error('The picture is too big for this device');F=null;cw=w;ch=h;if(!paint())throw Error('The picture is too big for this device');}
  cv.left=!!secs.length&&!F;return cv;}
function exportCSV(){const q=csvq;let t='Ch,Source,Type,Stand / mount,48V,Notes\n'+inputRows().map(i=>[i.ch,i.label,typeName(TYPES[i.t]),i.stand,i.p48?'48V':'',i.notes].map(q).join(',')).join('\n');
  const m=monRows();if(m.length)t+='\n\nMix,Monitor,Type,Notes\n'+m.map(i=>[i.mix,i.label,typeName(TYPES[i.t]),i.notes].map(q).join(',')).join('\n');offer(fileBase()+'-inputs.csv','\ufeff'+t);}
async function exportJSON(){const src=plot.photo&&phSrc(),back=await sqBackdrop(),out=Object.assign({},plot,src?{photoData:src}:{});if(back)out.sq=Object.assign({},plot.sq,{stage:Object.assign({},plot.sq.stage,{backdrop:back})});return offer(fileBase()+'.json',JSON.stringify(out,null,1));}
$('#importFile').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const p=JSON.parse(String(r.result).replace(/^\ufeff/,''));if(!p||!Array.isArray(p.items))throw 0;p.id=p.id||uid();const pd=p.photoData;delete p.photoData;if(p.photo&&typeof p.photo==='object'&&phReal(pd)){p.photo.id=uid()+uid();phSave(p.photo.id,pd);}setPlot(p);lastSaved='';dirty=true;updateStatus();toast('Opened '+(plot.name||'plot')+'. Save it to add it to the library.');}catch(err){toast('That file is not an MSP StageM plot.');}};r.readAsText(f);e.target.value='';});

/* ---------- Heights, shapes and lighting geometry (metres; z = height above the audience floor) ---------- */
function parseLen(v,dflt){
  if(v==null||v==='')return dflt;if(typeof v==='number')return v;
  const s=String(v).trim().toLowerCase().replace(/(\d),(\d)/g,'$1.$2');const m0=s.match(/-?\d*\.?\d+/);if(!m0)return dflt;const n=parseFloat(m0[0]);
  const fi=s.match(/(\d*\.?\d+)\s*(?:'|ft|feet|foot)\s*(\d*\.?\d+)?/);if(fi)return parseFloat(fi[1])*.3048+(fi[2]?parseFloat(fi[2])*.0254:0);
  if(/step/.test(s))return n*.17;if(/mm/.test(s))return n/1000;if(/cm/.test(s))return n/100;if(/"|\bin\b|\d\s*in|inch/.test(s))return n*.0254;if(/\d\s*m/.test(s))return n;return n/U();}
function pip(x,y,P){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a.y>y)!==(b.y>y)&&x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x)c=!c;}return c;}
function polyBounds(P){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of P){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);y0=Math.min(y0,p.y);y1=Math.max(y1,p.y);}return {x0,y0,x1,y1,w:x1-x0,h:y1-y0};}
function polyArea(P){let a=0;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];a+=p.x*q.y-q.x*p.y;}return a/2;}
function offsetPoly(P,d){const s=polyArea(P)>0?1:-1,n=P.length,out=[];
  for(let i=0;i<n;i++){const a=P[(i+n-1)%n],b=P[i],c=P[(i+1)%n];const u=[b.x-a.x,b.y-a.y],v=[c.x-b.x,c.y-b.y];const lu=Math.hypot(...u)||1,lv=Math.hypot(...v)||1;
    const n1=[u[1]/lu*s,-u[0]/lu*s],n2=[v[1]/lv*s,-v[0]/lv*s];let mx=n1[0]+n2[0],my=n1[1]+n2[1];const k=Math.max(.35,1+n1[0]*n2[0]+n1[1]*n2[1]);out.push({x:b.x+mx/k*d,y:b.y+my/k*d});}return out;}
const polyPath=P=>'M'+P.map(p=>`${r2(p.x*100)},${r2(p.y*100)}`).join(' L')+' Z';
function stagePoly(){const s=plot.stage;if(s.pts&&s.pts.length>2)return s.pts;const P=[{x:0,y:0},{x:s.w,y:0},{x:s.w,y:s.d}];
  if(s.thrustW>0&&s.thrustD>0){const a=(s.w-s.thrustW)/2;P.push({x:a+s.thrustW,y:s.d},{x:a+s.thrustW,y:s.d+s.thrustD},{x:a,y:s.d+s.thrustD},{x:a,y:s.d});}
  P.push({x:0,y:s.d});return P;}
const SB=()=>polyBounds(stagePoly());
function stageH(){const s=plot.stage;return Math.max(0,parseLen(s.height,s.steps>0?(s.steps+1)*.17:(plot.venue==='outdoor'?1:.3)));}
function stepBase(){const s=plot.stage;return s.pts?SB().y1:s.d;}
function stepsY(){const s=plot.stage;return (s.stepWrap?SB().y1:stepBase())+(s.steps||0)*(s.stepD||0);}
function audTop(){return Math.max(stepsY(),SB().y1);}
function stepRect(i){const s=plot.stage,b=SB();const w=s.stepW>0?s.stepW:b.w;const x=s.stepW>0?(b.x0+(s.stepX==null||s.stepX===''?(b.w-w)/2:+s.stepX)):b.x0;return {x,w,y:stepBase()+i*s.stepD,h:s.stepD};}
const stepZ=i=>stageH()*(plot.stage.steps-i)/(plot.stage.steps+1);
function roomPoly(){const e=plot.env;if(e.pts&&e.pts.length>2)return e.pts;const b=SB(),x0=b.x0-e.surround,x1=b.x1+e.surround,y0=b.y0-Math.max(e.behind,0),y1=audTop()+e.audience;return [{x:x0,y:y0},{x:x1,y:y0},{x:x1,y:y1},{x:x0,y:y1}];}
const ceilH=()=>plot.env.ceil>0?plot.env.ceil:(plot.venue==='outdoor'?6:5);
function rakeZ(y){const r=plot.env.rake||0;if(!r)return 0;const a=audTop()+.5,b=polyBounds(roomPoly()).y1;return b>a?clamp((y-a)/(b-a),0,1)*r:0;}
function toLocal(it,x,y){const a=-it.rot*Math.PI/180,dx=x-it.x,dy=y-it.y;return {x:dx*Math.cos(a)-dy*Math.sin(a),y:dx*Math.sin(a)+dy*Math.cos(a)};}
function toPlan(it,lx,ly){const a=it.rot*Math.PI/180;return {x:it.x+lx*Math.cos(a)-ly*Math.sin(a),y:it.y+lx*Math.sin(a)+ly*Math.cos(a)};}
const inside=(it,x,y,m)=>{const l=toLocal(it,x,y);return Math.abs(l.x)<=it.w/2+(m||0)&&Math.abs(l.y)<=it.h/2+(m||0);};
function bareZ(x,y){if(pip(x,y,stagePoly()))return stageH();const s=plot.stage;
  if(s.steps>0){if(s.stepWrap){const P=stagePoly();for(let i=0;i<s.steps;i++)if(pip(x,y,offsetPoly(P,(i+1)*s.stepD)))return stepZ(i);}
    else for(let i=0;i<s.steps;i++){const r=stepRect(i);if(x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h)return stepZ(i);}}
  return rakeZ(y);}
/* Where every item sits. Risers, sections, ramps and steps carry whatever stands on them. */
const WALK=['riser','deck','ramp','stairs','block','round'];
let HZ=new Map();
function tallOf(it){const d=TYPES[it.t]||{};if(it.tall>0)return it.tall;if(d.shape==='riser'&&it.elev)return Math.max(.02,parseLen(it.elev,d.tall||.2));return d.tall||.5;}
function walkZ(x,y,upto){let z=bareZ(x,y);for(const it of plot.items){if(it.id===upto)break;const d=TYPES[it.t];if(!d||!WALK.includes(d.shape)||!inside(it,x,y,.001))continue;const h=HZ.get(it.id);if(!h)continue;
    if(h.top!=null){const l=toLocal(it,x,y);let t=clamp((l.y+it.h/2)/it.h,0,1);if(d.shape==='stairs'){const n=Math.max(1,it.count||3);t=Math.floor(t*n)/n;}z=Math.max(z,h.top+(h.bot-h.top)*t);}else z=Math.max(z,h.z1);}return z;}
function calcHeights(){HZ=new Map();const H=stageH();
  const put=(it,z0,z1,o)=>HZ.set(it.id,Object.assign({z0,z1},o||{}));
  for(const it of plot.items){const d=TYPES[it.t];if(!d||!WALK.includes(d.shape)||(d.hang||it.lift>0))continue;
    if(d.shape==='ramp'||d.shape==='stairs'){const a=toPlan(it,0,-it.h/2-.12),b=toPlan(it,0,it.h/2+.12);let top=walkZ(a.x,a.y,it.id),bot=walkZ(b.x,b.y,it.id);
      if(it.tall>0)top=bot+it.tall;else if(Math.abs(top-bot)<.03)top=bot+(d.shape==='stairs'?(it.count||3)*.17:.4);put(it,Math.min(top,bot),Math.max(top,bot),{top,bot});continue;}
    const z0=walkZ(it.x,it.y,it.id);let h=tallOf(it);if(d.shape==='deck'&&!(it.tall>0))h=it.elev?parseLen(it.elev,.2):(z0>=H-.01?.03:Math.max(.05,H-z0));put(it,z0,z0+Math.max(.01,h));}
  for(const it of plot.items){if(HZ.has(it.id))continue;const d=TYPES[it.t]||{};const h=tallOf(it);
    if(isHung(it)){const z=+it.z||0;put(it,z,z+h);continue;}
    let z=(FLAT.includes(d.shape)?0:walkZ(it.x,it.y))+(it.lift||0);
    if(d.shape==='laptop')for(const o of plot.items)if(TYPES[o.t].shape==='table'&&inside(o,it.x,it.y))z+=tallOf(o);
    put(it,z,z+h);}}
const FLAT=['zone','text','arrow','area','water'];
function isHung(it){const d=TYPES[it.t]||{};return d.light?it.mount!=='Floor':!!d.hang;}
const zOf=it=>HZ.get(it.id)||{z0:0,z1:1};
/* lights */
const isLight=it=>!!(TYPES[it.t]&&TYPES[it.t].light);
const lights=()=>plot.items.filter(isLight);
function lightPos(it){const h=zOf(it);return {x:it.x,y:it.y,z:isHung(it)?h.z0+.12:h.z0+.18};}
function aimPos(it){const x=it.ax==null?it.x:it.ax,y=it.ay==null?it.y+.01:it.ay;return {x,y,z:walkZ(x,y)+(it.az||0)};}
function beamEnd(it){const p=lightPos(it),a=aimPos(it);let d=[a.x-p.x,a.y-p.y,a.z-p.z];const L=Math.hypot(...d)||.01;d=d.map(v=>v/L);const R=roomPoly(),wall=plot.venue!=='outdoor'&&plot.env.walls,top=ceilH();
  let t=.3;const max=wall?40:28;for(;t<max;t+=.12){const x=p.x+d[0]*t,y=p.y+d[1]*t,z=p.z+d[2]*t;if(t>L*.85&&z<=walkZ(x,y))break;if(z<0||(!wall&&d[2]>0&&z>top+1))break;if(wall&&(z>top||(pip(p.x,p.y,R)&&!pip(x,y,R))))break;}
  return {x:p.x+d[0]*t,y:p.y+d[1]*t,z:Math.max(0,p.z+d[2]*t),t,L,d,r:Math.tan((it.beam||25)/2*Math.PI/180)*t};}
const gel=it=>it.gel||'#fff1d6';
function lum(h){const n=parseInt(h.slice(1),16);return (.3*(n>>16)+.59*(n>>8&255)+.11*(n&255))/255;}
function sheetGel(it){const g=gel(it);return lum(g)>.8?'#f0b93a':g;}
function lightRot(it){const d=TYPES[it.t];if(!d.light||d.linear)return it.rot;const dx=(it.ax==null?it.x:it.ax)-it.x,dy=(it.ay==null?it.y+1:it.ay)-it.y;return Math.hypot(dx,dy)<.02?it.rot:Math.atan2(dx,-dy)*180/Math.PI;}
/* a truss or pipe carries the fixtures hung on it */
const isRig=it=>TYPES[it.t]&&TYPES[it.t].rig;
function hungOn(tr){if(!isRig(tr))return [];return plot.items.filter(i=>i!==tr&&(isLight(i)||TYPES[i.t].hang)&&!isRig(i)&&isHung(i)&&inside(tr,i.x,i.y,.2)&&Math.abs((+i.z||0)-(+tr.z||0))<.9);}
function carry(tr,from,list){const a=(tr.rot-from.rot)*Math.PI/180;for(const m of list){const dx=m.x-from.x,dy=m.y-from.y;m.it.x=r2(tr.x+dx*Math.cos(a)-dy*Math.sin(a));m.it.y=r2(tr.y+dx*Math.sin(a)+dy*Math.cos(a));m.it.z=r2(Math.max(0,m.z+((+tr.z||0)-(+from.z||0))));}}
const grabRig=tr=>({from:{x:tr.x,y:tr.y,z:tr.z,rot:tr.rot},list:hungOn(tr).map(it=>({it,x:it.x,y:it.y,z:+it.z||0}))});
function snapToRig(it){if(!isLight(it)||!isHung(it)||it.mount!=='Truss')return null;const tr=plot.items.find(o=>isRig(o)&&inside(o,it.x,it.y,.15));if(tr){it.z=r2((+tr.z||0)-.3);return tr;}return null;}
const aimTargets=()=>plot.items.filter(i=>['person','pulpit','kit','keys','piano','riser'].includes(TYPES[i.t].shape)&&i.label);
function setAim(it,k){const b=SB();const cx=(b.x0+b.x1)/2,cy=(b.y0+b.y1)/2;
  if(k==='centre'){it.ax=r2(cx);it.ay=r2(cy);it.az=1.2;}else if(k==='down'){it.ax=it.x;it.ay=it.y;it.az=0;}
  else if(k==='aud'){it.ax=it.x;it.ay=r2(audTop()+polyBounds(roomPoly()).y1)/2;it.az=1;}
  else if(k==='back'){it.ax=it.x;it.ay=r2(polyBounds(roomPoly()).y0);it.az=2;}
  else{const o=plot.items.find(i=>i.id===k);if(o){it.ax=o.x;it.ay=o.y;it.az=TYPES[o.t].shape==='person'?1.45:.9;}}}
/* example rig sized to the stage */
function starterRig(){const b=SB(),out=plot.venue==='outdoor',top=ceilH();const trim=r2(clamp(top-(out?.7:.6),2.4,9));const cx=(b.x0+b.x1)/2,cy=(b.y0+b.y1)/2,w=r2(Math.max(2,b.w*.82));
  const rb=polyBounds(roomPoly());const fy=r2(Math.min(audTop()+clamp((rb.y1-audTop())*.45,1,5),rb.y1-.4));const add=[];const n=clamp(Math.round(w/1.7),3,8);
  add.push(mk('truss',r2(cx),fy,{w,z:trim,label:'Front truss'}));
  for(let i=0;i<n;i++){const x=r2(cx-w/2+w*(i+.5)/n);add.push(mk('ellip',x,fy,{z:r2(trim-.3),ax:r2(clamp(cx+(x-cx)*.8,b.x0+.5,b.x1-.5)),ay:r2(b.y0+b.h*.62),az:1.3,label:'Front '+(i+1),beam:30}));}
  const uy=r2(b.y0+Math.min(.5,b.h*.12));add.push(mk('truss',r2(cx),uy,{w,z:trim,label:'Back truss'}));const cols=['#d4a800','#3f7300','#2f6bff','#3f7300'];
  for(let i=0;i<n;i++){const x=r2(cx-w/2+w*(i+.5)/n);add.push(mk('wash',x,uy,{z:r2(trim-.3),ax:x,ay:r2(b.y0+b.h*.6),az:0,gel:cols[i%4],label:'Back '+(i+1),beam:24}));}
  if(!out)for(let i=0;i<4;i++){const x=r2(b.x0+b.w*(i+.5)/4);add.push(mk('uplight',x,r2(b.y0+.18),{ax:x,ay:r2(rb.y0+.02),az:2.2,gel:i%2?'#3f7300':'#d4a800',label:'Uplight '+(i+1)}));}
  return add;}
function addRig(){const add=starterRig();plot.items.push(...add);commit();renderAll();fit();toast(add.length+' lighting items added as an example. Move, recolour or remove any of them.');}
/* DMX */
function patchLights(){let u=0;const ord=lights().sort((a,b)=>b.y-a.y||a.x-b.x);const used=new Set(ord.map(i=>String(i.unit||'')).filter(Boolean));let n=0;
  for(const it of ord)if(!it.unit){do{u++;}while(used.has(String(u)));it.unit=String(u);n++;}
  const occ=ord.filter(i=>i.addr>0&&i.dmx>0).map(i=>[(i.uni||1),+i.addr,+i.addr+ +i.dmx-1]);let uni=1,ad=1;
  for(const it of ord){if(it.addr>0||!(it.dmx>0))continue;for(;;){if(ad+it.dmx-1>512){uni++;ad=1;}const hit=occ.find(o=>o[0]===uni&&ad<=o[2]&&ad+it.dmx-1>=o[1]);if(!hit)break;ad=hit[2]+1;}
    it.uni=uni;it.addr=ad;occ.push([uni,ad,ad+it.dmx-1]);ad+=+it.dmx;n++;}
  return n;}
function dmxClash(){const L=lights().filter(i=>i.addr>0&&i.dmx>0),bad=new Set();for(let a=0;a<L.length;a++){if(+L[a].addr+ +L[a].dmx-1>512)bad.add(L[a].id);for(let b=a+1;b<L.length;b++){const p=L[a],q=L[b];if((p.uni||1)===(q.uni||1)&&+p.addr<=+q.addr+ +q.dmx-1&&+q.addr<=+p.addr+ +p.dmx-1&&!(p.addr==q.addr&&p.t===q.t)){bad.add(p.id);bad.add(q.id);}}}return bad;}
/* shape presets for the stage and the room */
function shapePreset(k,b){const {x0,y0,x1,y1}=b,w=x1-x0,h=y1-y0,P=[],p=(x,y)=>P.push({x:r2(x0+x*w),y:r2(y0+y*h)});
  if(k==='rect'){p(0,0);p(1,0);p(1,1);p(0,1);}
  else if(k==='thrust'){p(0,0);p(1,0);p(1,.6);p(.68,.6);p(.68,1);p(.32,1);p(.32,.6);p(0,.6);}
  else if(k==='curve'){p(0,0);p(1,0);p(1,.7);for(let i=1;i<10;i++){const t=i/10;p(1-t,.7+.3*Math.sin(Math.PI*t));}p(0,.7);}
  else if(k==='trap'){p(.18,0);p(.82,0);p(1,1);p(0,1);}
  else if(k==='fan'){p(.25,0);p(.75,0);p(1,.75);p(.8,1);p(.2,1);p(0,.75);}
  else if(k==='oct'){p(.29,0);p(.71,0);p(1,.29);p(1,.71);p(.71,1);p(.29,1);p(0,.71);p(0,.29);}
  else if(k==='round'){for(let i=0;i<24;i++){const a=i/24*Math.PI*2;p(.5+.5*Math.cos(a),.5+.5*Math.sin(a));}}
  else if(k==='l'){p(0,0);p(1,0);p(1,1);p(.55,1);p(.55,.6);p(0,.6);}
  return P;}
const SHAPES=[['rect','Rectangle'],['thrust','T / thrust'],['curve','Curved front'],['trap','Trapezoid'],['fan','Fan'],['oct','Octagon'],['round','Round'],['l','L-shape'],['custom','Custom (drag the corners)']];

/* ---------- 2D beams, aim handles, seat marker and shape editing (plan) ---------- */
function planBeam(it){const p=lightPos(it),a=aimPos(it),e=beamEnd(it);const x0=p.x*100,y0=p.y*100,x1=e.x*100,y1=e.y*100,r=Math.min(e.r,6)*100;const c=sheetGel(it),op=.04+.1*(it.int==null?1:it.int/100);
  const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy);let d='';if(L>r*1.02){const ang=Math.atan2(dy,dx),b=Math.acos(r/L);const q=s=>`${r2(x1+Math.cos(ang+Math.PI+s*b)*r)},${r2(y1+Math.sin(ang+Math.PI+s*b)*r)}`;d=`<path d="M${x0},${y0} L${q(1)} A${r2(r)} ${r2(r)} 0 1 1 ${q(-1)} Z" fill="${c}" fill-opacity="${op}" stroke="${c}" stroke-opacity=".45" stroke-width="1.5"/>`;}
  else d=`<circle cx="${x1}" cy="${y1}" r="${r}" fill="${c}" fill-opacity="${op}" stroke="${c}" stroke-opacity=".45" stroke-width="1.5"/>`;
  return `<g pointer-events="none">${d}</g>`;}
function aimSVG(x0,y0,x,y,k){return `<line x1="${x0}" y1="${y0}" x2="${x}" y2="${y}" stroke="#3f7300" stroke-width="${1.5*k}" stroke-dasharray="${5*k} ${4*k}" pointer-events="none"/><g data-h="aim" style="cursor:crosshair"><circle cx="${x}" cy="${y}" r="${14*k}" fill="#fff" fill-opacity=".55"/><circle cx="${x}" cy="${y}" r="${9*k}" fill="none" stroke="#3f7300" stroke-width="${2.5*k}"/><path d="M${x-14*k},${y}h${28*k}M${x},${y-14*k}v${28*k}" stroke="#3f7300" stroke-width="${1.5*k}"/></g>`;}
function seatPos(){const c=plot.cam,b=SB(),R=polyBounds(roomPoly());if(c.x!=null)return {x:c.x,y:c.y};const at=audTop();const cx=(b.x0+b.x1)/2;for(const f of [.82,.68,.55,.42,.93,.3]){const y=Math.max(at+.8,at+(R.y1-at)*f);if(!plot.items.some(i=>!FLAT.includes(TYPES[i.t].shape)&&!isHung(i)&&!['pews','seats'].includes(TYPES[i.t].shape)&&inside(i,cx,y,.7)))return {x:r2(cx),y:r2(y)};}return {x:r2(cx),y:r2(Math.max(at+.8,at+(R.y1-at)*.82))};}
const eyeH=()=>plot.cam.eye>0?plot.cam.eye:(plot.venue==='outdoor'?1.65:1.2);
function seatMark(){const s=seatPos(),k=1/pxPerCm(),b=SB();const x=s.x*100,y=s.y*100,a=Math.atan2(((b.x0+b.x1)/2)-s.x,-(((b.y0+b.y1)/2)-s.y))*180/Math.PI;
  return `<g data-h="seat" style="cursor:grab" transform="translate(${x} ${y}) scale(${k}) rotate(${a})"><title>Audience seat for the 3D view. Drag it anywhere.</title><path d="M0,0 L-15,-26 A30 30 0 0 1 15,-26 Z" fill="#7d8f00" fill-opacity=".25"/><circle r="11" fill="#fff" stroke="#3f7300" stroke-width="2.5"/><g transform="rotate(${-a})"><path d="M-6.5,0 Q0,-6.5 6.5,0 Q0,6.5 -6.5,0Z" fill="none" stroke="#3f7300" stroke-width="1.6"/><circle r="2.2" fill="#3f7300"/></g></g>`;}
const editPts=()=>shapeEdit==='stage'?plot.stage.pts:plot.env.pts;
function setShapeEdit(k){if(k){if(k==='stage'&&!plot.stage.pts){plot.stage.pts=stagePoly().map(p=>({...p}));plot.stage.shape='custom';}
    if(k==='room'&&!plot.env.pts){plot.env.pts=roomPoly().map(p=>({x:r2(p.x),y:r2(p.y)}));}commit();if(mode!=='plan')setMode('plan');}
  shapeEdit=k;ptSel=-1;selId=null;$('#hint').innerHTML=k?'Drag a corner to move it. Drag a small dot to add a corner. Select a corner and press <span class="kbd">Del</span> to remove it. <span class="kbd">Esc</span> when done.':HINTS[mode];showInspTab('plot');renderSheet();}
function shapeHandles(){const P=editPts();if(!P)return '';const k=1/pxPerCm();let g=`<path d="${polyPath(P)}" fill="#d4a800" fill-opacity=".08" stroke="#3f7300" stroke-width="${2.5*k}" pointer-events="none"/>`;
  P.forEach((p,i)=>{const q=P[(i+1)%P.length],mx=(p.x+q.x)*50,my=(p.y+q.y)*50,L=Math.hypot(p.x-q.x,p.y-q.y);g+=`<circle data-m="${i}" cx="${mx}" cy="${my}" r="${6*k}" fill="#fff" stroke="#7d8f00" stroke-width="${2*k}" style="cursor:copy"/>`;
    if(L/k*100>60)g+=`<text x="${mx}" y="${my-11*k}" font-size="${12*k}" font-weight="600" fill="#2e5000" stroke="#fff" stroke-width="${3*k}" paint-order="stroke" text-anchor="middle" font-family="${MONO_FONT}" pointer-events="none">${fmtLen(L)}</text>`;});
  P.forEach((p,i)=>{g+=`<rect data-p="${i}" x="${p.x*100-8*k}" y="${p.y*100-8*k}" width="${16*k}" height="${16*k}" rx="${3*k}" fill="${i===ptSel?'#d4a800':'#3f7300'}" stroke="#fff" stroke-width="${2*k}" style="cursor:move"/>`;});return g;}
function shapeDown(ev,w){const P=editPts();if(!P)return false;const a=ev.target.closest('[data-p]'),m=ev.target.closest('[data-m]');let i=-1;if(a)i=+a.dataset.p;else if(m){i=+m.dataset.m+1;P.splice(i,0,{x:r2(snapV(w.x)),y:r2(snapV(w.y))});}
  if(i<0)return false;ptSel=i;drag={mode:'pt',i,moved:!!m,it:{}};if(shapeEdit==='stage')plot.stage.shape='custom';renderSheet();return true;}
function shapeMove(w){const p=editPts()[drag.i];p.x=r2(snapV(w.x));p.y=r2(snapV(w.y));drag.moved=true;if(shapeEdit==='stage'){const b=SB();plot.stage.w=r2(b.w);plot.stage.d=r2(b.h);}renderSheet();}
function shapeDel(){const P=editPts();if(ptSel<0||!P)return;if(P.length<=3){toast('A shape needs at least three corners.');return;}P.splice(ptSel,1);ptSel=-1;commit();renderAll();}

/* ---------- 2D audience view: a scale drawing of what the house sees ---------- */
function frontBounds(){calcHeights();const R=polyBounds(roomPoly()),b=SB();let x0=Math.min(R.x0,b.x0),x1=Math.max(R.x1,b.x1),z=ceilH();for(const it of plot.items){const h=halfExtent(it),q=zOf(it);x0=Math.min(x0,it.x-h.x/100-.2);x1=Math.max(x1,it.x+h.x/100+.2);z=Math.max(z,q.z1+.2);}
  x0-=.9;const t=plot.view.titleBlock?titleH()*1.35+.3:.5;return {x0,x1:x1+.4,y0:-z-t,y1:.7,z};}
function person(w,h,c,skin){const k=h/172;return `<g transform="scale(${k})"><path d="M-17,0 L-14,-84 H14 L17,0 H5 L0,-70 L-5,0 Z" fill="#2c3340"/><path d="M-22,-82 L-25,-138 Q-24,-148 -10,-149 H10 Q24,-148 25,-138 L22,-82 L16,-90 V-78 H-16 V-90 Z" fill="${c}"/><circle cy="-161" r="11.5" fill="${skin||'#a5744f'}"/></g>`;}
function micStand(h,c,boom){return `<path d="M-13,0 L0,-10 L13,0 M0,-10 V${-h+(boom?12:6)} ${boom?`L14,${-h}`:''}" stroke="#4a5160" stroke-width="2.6" fill="none" stroke-linecap="round"/><ellipse cx="${boom?14:0}" cy="${-h}" rx="5" ry="6.5" fill="${c}"/>`;}
function elevShape(it,def,w,h){const c=it.color||def.color,box=(x,y,ww,hh,f,o)=>`<rect x="${r2(x)}" y="${r2(y)}" width="${r2(ww)}" height="${r2(hh)}" fill="${f}" ${o||''}/>`;const B=(f,o)=>box(-w/2,-h,w,h,f||c,o);
  const facing=()=>{const l=((it.rot%360)+540)%360-180;return Math.abs(l)>100;};const m=Math.min(w,h);
  switch(def.shape){
    case 'mic':if(it.stand==='Clip'||it.stand==='Inside drum'||it.stand==='Kick port')return `<circle cy="${-h}" r="6" fill="${c}"/>`;return micStand(h,c,/boom/i.test(it.stand||''));
    case 'pmic':return micStand(h,c,false);
    case 'wmic':return gearKind(it)==='headset'||it.stand==='Headset'?`<circle cy="${-h}" r="5" fill="${c}"/>`:`<path d="M0,${-h+6} v16" stroke="#2c3340" stroke-width="5" stroke-linecap="round"/><circle cy="${-h}" r="6.5" fill="${c}"/>`;
    case 'laptop':return box(-w/2,-h,w,h*.9,c,'rx="2"')+box(-w/2-3,-3,w+6,3,'#8a93a3');
    case 'wedge':return `<path d="M${-w/2},0 H${w/2} L${w*.44},${-h} H${-w*.44} Z" fill="${c}"/>`;
    case 'spk':case 'amp':return B(c,'rx="3"')+(facing()||def.shape==='amp'?`<circle cy="${-h*.3}" r="${Math.min(w*.36,h*.24)}" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/><rect x="${-w*.32}" y="${-h*.88}" width="${w*.64}" height="${h*.2}" rx="3" fill="#fff" opacity=".35"/>`:'');
    case 'flown':{let l='';const n=Math.max(2,Math.round(h/30));for(let i=1;i<n;i++)l+=`<line x1="${-w/2}" x2="${w/2}" y1="${-h*i/n}" y2="${-h*i/n}" stroke="#fff" stroke-width="2" opacity=".6"/>`;const g=zOf(it).z0;return (isHung(it)?`<path d="M${-w*.3},${-h} V${-h-40} M${w*.3},${-h} V${-h-40}" stroke="#4a5160" stroke-width="2"/>`:`<path d="M${-w*.4},0 V${-h} M${w*.4},0 V${-h}" stroke="#4a5160" stroke-width="5"/>`)+(isHung(it)?B(c):box(-w/2,-h,w,h*.35,c))+(isHung(it)?l:'');}
    case 'sub':return B(c,'rx="3"')+`<circle cy="${-h/2}" r="${m*.34}" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/>`;
    case 'tv':return `<path d="M${-w*.2},0 H${w*.2} M0,0 V${-h*.5}" stroke="#4a5160" stroke-width="5"/>`+box(-w/2,-h,w,h*.52,c,'rx="2"');
    case 'kit':{const k=Math.min(w/220,h/140);const s=(x,y,ww,hh,f)=>box(x*k-ww*k/2,-y*k,ww*k,hh*k,f,'rx="3"');const cy=(x,y,r)=>`<path d="M${x*k},0 V${-y*k}" stroke="#8a93a3" stroke-width="2"/><ellipse cx="${x*k}" cy="${-y*k}" rx="${r*k}" ry="${3.5*k}" fill="${C.gold}"/>`;return cy(-78,132,30)+cy(70,138,28)+cy(86,92,18)+s(-58,64,46,48,'#2b3e66')+s(-18,96,30,26,'#1d2433')+s(18,96,30,26,'#1d2433')+s(48,70,38,16,'#ece7dc')+`<circle cx="0" cy="${-31*k}" r="${31*k}" fill="${c}" stroke="#d4a800" stroke-width="${3*k}"/>`;}
    case 'drum':return gearKind(it)==='kick'?`<circle cy="${-h/2}" r="${h/2}" fill="${c}" stroke="#8a93a3" stroke-width="3"/>`:`<path d="M${-w*.35},0 L0,${-h*.6} L${w*.35},0" stroke="#8a93a3" stroke-width="2" fill="none"/>`+box(-w/2,-h,w,Math.min(h*.6,w*.75),c,'rx="2" stroke="#8a93a3" stroke-width="2"');
    case 'hh':case 'cym':return `<path d="M-12,0 L0,-12 L12,0 M0,-12 V${-h}" stroke="#8a93a3" stroke-width="2.4" fill="none"/><ellipse cy="${-h}" rx="${w/2}" ry="4" fill="${c}"/>`;
    case 'throne':return `<path d="M-12,0 L0,-14 L12,0 M0,-14 V${-h}" stroke="#8a93a3" stroke-width="3" fill="none"/>`+box(-w/2,-h,w,9,c,'rx="4"');
    case 'keys':return `<path d="M${-w*.32},0 L${w*.32},${-h+12} M${w*.32},0 L${-w*.32},${-h+12}" stroke="#4a5160" stroke-width="4"/>`+box(-w/2,-h,w,13,c,'rx="2"')+box(-w*.46,-h-3,w*.92,4,'#fff','stroke="#4a5160" stroke-width="1"');
    case 'piano':return box(-w*.42,-h*.65,8,h*.65,c)+box(w*.36,-h*.65,8,h*.65,c)+box(-w/2,-h,w,h*.4,c,'rx="6"');
    case 'perc':return [-1,1].map(s=>`<path d="M${s*w*.25-w*.17},${-h} h${w*.34} l${-w*.05},${h*.75} h${-w*.24} Z" fill="${c}" stroke="#d4a800" stroke-width="2"/>`).join('')+`<path d="M${-w*.35},0 L${-w*.25},${-h*.4} M${w*.35},0 L${w*.25},${-h*.4}" stroke="#4a5160" stroke-width="3"/>`;
    case 'person':return person(w,h,c);
    case 'riser':case 'deck':return B(c,'stroke="#8a7a66" stroke-width="2.5"');
    case 'stairs':{const n=Math.max(1,it.count||3);let s='';for(let i=0;i<n;i++)s+=box(-w/2,-h*(n-i)/n,w,h*(n-i)/n,['#dfe4ea','#e7ebf0','#eef1f4'][i%3],'stroke="#9aa3ae" stroke-width="1.5"');return s;}
    case 'ramp':return B(c,'stroke="#8a93a3" stroke-width="2"');
    case 'pulpit':return `<path d="M${-w*.42},0 H${w*.42} L${w/2},${-h} H${-w/2} Z" fill="${c}"/><path d="M0,${-h*.72} V${-h*.3} M${-h*.13},${-h*.58} H${h*.13}" stroke="#e2c99a" stroke-width="4"/>`;
    case 'chair':return box(-w/2,-h,w,h*.52,'#6e5a46','rx="3"')+box(-w/2,-h*.5,w,8,c)+`<path d="M${-w*.42},0 V${-h*.5} M${w*.42},0 V${-h*.5}" stroke="#6e5a46" stroke-width="4"/>`;
    case 'mstand':return `<path d="M-12,0 L0,-10 L12,0 M0,-10 V${-h*.8}" stroke="${c}" stroke-width="3" fill="none"/>`+box(-w/2,-h,w,h*.25,c);
    case 'table':return box(-w/2,-h,w,h,c,'stroke="#a48c73" stroke-width="2" opacity=".95"');
    case 'rail':return `<path d="M${-w/2},0 V${-h} H${w/2} V0 M${-w/2},${-h*.5} H${w/2}" stroke="${c}" stroke-width="5" fill="none"/>`;
    case 'door':return B('#8a6f52','stroke="#1d2433" stroke-width="4"')+`<circle cx="${w*.36}" cy="${-h*.48}" r="4" fill="#d4a800"/>`;
    case 'window':return B('#cfe0ea','stroke="#1d2433" stroke-width="4"')+`<path d="M0,0 V${-h} M${-w/2},${-h/2} H${w/2}" stroke="#1d2433" stroke-width="3"/>`;
    case 'foh':return box(-w/2,-h*.72,w,h*.72,'#c9d0d9','stroke="'+c+'" stroke-width="3"')+box(-w*.32,-h,w*.64,h*.28,c,'rx="3"');
    case 'ldesk':return box(-w/2,-h*.75,w,h*.75,'#c9d0d9','stroke="'+c+'" stroke-width="2"')+box(-w*.4,-h,w*.8,h*.25,c,'rx="2"');
    case 'camera':return `<path d="M${-w*.6},0 L0,${-h*.75} L${w*.6},0 M0,${-h*.75} V0" stroke="#4a5160" stroke-width="3" fill="none"/>`+box(-w/2,-h,w,h*.2,c,'rx="3"');
    case 'tent':return `<path d="M${-w/2},${-h*.7} L0,${-h} L${w/2},${-h*.7} V${-h*.62} H${-w/2} Z" fill="${c}" fill-opacity=".75"/><path d="M${-w/2+3},0 V${-h*.7} M${w/2-3},0 V${-h*.7}" stroke="${c}" stroke-width="5"/>`;
    case 'tree':return box(-w*.03-4,-h*.5,w*.06+8,h*.5,'#6b4a2f')+`<ellipse cy="${-h*.66}" rx="${w/2}" ry="${h*.35}" fill="${c}" fill-opacity=".75"/>`;
    case 'hedge':return B(c,'rx="12" fill-opacity=".85"');
    case 'fence':case 'barricade':{let l='';const n=Math.max(2,Math.round(w/22));for(let i=0;i<=n;i++)l+=`M${-w/2+w*i/n},0 V${-h}`;return `<path d="${l} M${-w/2},${-h} H${w/2} M${-w/2},${-h*.15} H${w/2}" stroke="${c}" stroke-width="2.6" fill="none"/>`;}
    case 'building':{let s=B(c,'stroke="#4a4238" stroke-width="4"')+`<path d="M${-w*.54},${-h} L0,${-h*1.28} L${w*.54},${-h} Z" fill="#6e5a46"/>`;const n=Math.max(1,Math.floor(w/170));for(let i=0;i<n;i++)s+=box(-w/2+w*(i+.5)/n-32,-h*.72,64,70,'#cfe0ea','stroke="#4a4238" stroke-width="3"');return s;}
    case 'vehicle':return box(-w/2,-h,w,h*.86,c,'rx="6"')+`<circle cx="${-w*.34}" cy="${-h*.1}" r="${h*.12}" fill="#1d2433"/><circle cx="${w*.34}" cy="${-h*.1}" r="${h*.12}" fill="#1d2433"/>`;
    case 'lamp':return `<path d="M0,0 V${-h*.93}" stroke="${c}" stroke-width="7"/><circle cy="${-h*.96}" r="16" fill="#ffe9a8" stroke="${c}" stroke-width="3"/>`;
    case 'truss':case 'tower':{let d='';const v=def.shape==='tower',L=v?h:w,S=v?w:h,n=Math.max(2,Math.round(L/S));for(let i=0;i<n;i++){const a=L*i/n,b=L*(i+1)/n;d+=v?`M${i%2?S/2:-S/2},${-a}L${i%2?-S/2:S/2},${-b}`:`M${-w/2+a},${i%2?-h:0}L${-w/2+b},${i%2?0:-h}`;}return B('#fff',`fill-opacity=".5" stroke="${c}" stroke-width="4"`)+`<path d="${d}" stroke="${c}" stroke-width="2"/>`;}
    case 'lstand':return `<path d="M-45,0 L0,-55 L45,0 M0,-10 V${-h}" stroke="${c}" stroke-width="4.5" fill="none"/><path d="M${-w/2},${-h} H${w/2}" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`;
    case 'ledwall':return B(c)+box(-w/2+4,-h+4,w-8,h-8,'url(#mspg)')+`<text y="${-h/2}" font-size="${Math.min(h*.2,w*.14)}" font-weight="700" fill="#fff" text-anchor="middle" dominant-baseline="central" font-family="${LABEL_FONT}">${esc(it.label||'')}</text>`;
    case 'screen':return B('#fff','stroke="#1d2433" stroke-width="5"');
    case 'drape':{let l='';const n=Math.max(4,Math.round(w/22));for(let i=1;i<n;i++)l+=`M${-w/2+w*i/n},0 V${-h}`;return B(c,'fill-opacity=".85"')+`<path d="${l}" stroke="#fff" stroke-opacity=".18" stroke-width="3"/>`;}
    case 'round':return B(c,'rx="3" stroke="#4a5364" stroke-width="2.5"');
    case 'block':case 'balcony':return B(c,'stroke="#4a5364" stroke-width="2.5"');
    case 'lpar':case 'lfres':case 'lellip':case 'lmove':case 'lbar':case 'lblind':{const g=it.on===false?'#8a93a3':gel(it),r=Math.min(w,h)/2;const stand=it.mount==='Stand'?`<path d="M0,0 V${zOf(it).z0*100} m-35,0 L0,${zOf(it).z0*100-40} l35,40" stroke="#4a5160" stroke-width="4" fill="none"/>`:'';
      if(def.linear)return stand+box(-w/2,-h*.6,w,h*.4,c,'rx="3"')+box(-w*.46,-h*.5,w*.92,h*.2,g);return stand+`<rect x="${-r}" y="${-h}" width="${2*r}" height="${h}" rx="${r*.5}" fill="${c}"/><circle cy="${-h/2}" r="${r*.62}" fill="${g}" stroke="#1d2433" stroke-width="2"/>`;}
    case 'pews':case 'seats':case 'zone':case 'text':case 'arrow':case 'area':case 'water':return '';
  }return B(c,'rx="2"');}
function frontSVG(withSel){
  calcHeights();const p=plot,s=p.stage,e=p.env,K=p.look,o=p.venue==='outdoor',B=frontBounds(),R=polyBounds(roomPoly()),b=SB(),H=stageH(),X=v=>r2(v*100),fs=p.view.labelSize*100;
  let g=`<defs><linearGradient id="mspg"><stop offset="0" stop-color="#d4a800"/><stop offset=".55" stop-color="#7d8f00"/><stop offset="1" stop-color="#2e5000"/></linearGradient></defs>`;
  g+=`<rect x="${X(B.x0)-3000}" y="${X(B.y0)-3000}" width="${X(B.x1-B.x0)+6000}" height="${X(B.y1-B.y0)+6000}" fill="#fbfbf8"/>`;
  const top=ceilH();
  if(o)g+=`<rect x="${X(B.x0)-3000}" y="${X(-B.z)}" width="${X(B.x1-B.x0)+6000}" height="${X(B.z)}" fill="#eaf2f7"/>`;
  else g+=`<rect x="${X(R.x0)}" y="${X(-top)}" width="${X(R.w)}" height="${X(top)}" fill="${K.back||K.wall||'#efece4'}"/>`;
  g+=`<rect x="${X(B.x0)-3000}" y="0" width="${X(B.x1-B.x0)+6000}" height="3000" fill="${o?'#dfe8d2':'#e4dfd4'}"/><line x1="${X(B.x0)-3000}" x2="${X(B.x1)+3000}" y1="0" y2="0" stroke="#7d8896" stroke-width="3"/>`;
  if(!o&&e.walls)g+=`<path d="M${X(R.x0)},0 V${X(-top)} H${X(R.x1)} V0" fill="none" stroke="${K.wall||'#1d2433'}" stroke-width="12"/>`;
  if(o&&e.canopy)g+=`<path d="M${X(b.x0-.5)},0 V${X(-top)} M${X(b.x1+.5)},0 V${X(-top)}" stroke="#6b7480" stroke-width="10"/><rect x="${X(b.x0-.8)}" y="${X(-top)-26}" width="${X(b.w+1.6)}" height="26" fill="#4f7f3a"/>`;
  const front=stepBase();
  const list=p.items.filter(it=>!FLAT.includes(TYPES[it.t].shape)&&(isHung(it)||it.y<audTop()+4.5||it.id===selId)&&(p.view.lx||!(isLight(it)||isRig(it)))).map(it=>({it,k:it.y+(isHung(it)?0:halfExtent(it).y/200)})).sort((a,c)=>a.k-c.k).map(a=>a.it);
  const drawIt=it=>{const d=TYPES[it.t],h=halfExtent(it),q=zOf(it);let w=h.x*2;if(isLight(it)&&!d.linear)w=Math.min(it.w,it.h)*100;if(d.shape==='kit'||d.shape==='person')w=it.w*100;
    const c=elevShape(it,d,Math.max(w,4),(q.z1-q.z0)*100);return c?`<g data-id="${it.id}" class="it" transform="translate(${X(it.x)} ${X(-q.z0)})">${c}</g>`:'';};
  const inFront=it=>it.y>front-.05;
  // behind and on the deck, deck face over their feet line, then what stands in front
  let deck='';if(s.steps>0)for(let i=0;i<s.steps;i++){const r=stepRect(i),k=(i+1)*s.stepD,xa=s.stepWrap?b.x0-k:r.x,ww=s.stepWrap?b.w+2*k:r.w;deck+=`<rect x="${X(xa)}" y="${X(-stepZ(i))}" width="${X(ww)}" height="${X(stepZ(i))}" fill="${K.step||['#e2e6ec','#e9ecf1','#f0f2f5','#f4f6f8'][i%4]}" stroke="#9aa3ae" stroke-width="2"/>`;}
  g+=`<rect x="${X(b.x0)}" y="${X(-H)}" width="${X(b.w)}" height="${X(H)}" fill="${K.deck||'#cfd6df'}" stroke="#7d8896" stroke-width="4"/>`;
  for(const it of list)if(!inFront(it)&&!isHung(it))g+=drawIt(it);
  g+=deck;for(const it of list)if(inFront(it)&&!isHung(it))g+=drawIt(it);
  if(p.view.lx&&p.view.beams)for(const it of p.items)if(isLight(it)&&it.on!==false){const a=lightPos(it),q=beamEnd(it),r=Math.min(q.r,5),dx=q.x-a.x,dz=q.z-a.z,L=Math.hypot(dx,dz)||.01,nx=-dz/L*r,nz=dx/L*r,c=sheetGel(it);const flat=L<r*1.2;
      const op=.05+.13*(it.int==null?1:it.int/100);g+=flat?`<circle cx="${X(q.x)}" cy="${X(-q.z)}" r="${X(r)}" fill="${c}" fill-opacity="${op}" pointer-events="none"/>`:`<path d="M${X(a.x)},${X(-a.z)} L${X(q.x+nx)},${X(-Math.max(0,q.z+nz))} L${X(q.x-nx)},${X(-Math.max(0,q.z-nz))} Z" fill="${c}" fill-opacity="${op}" stroke="${c}" stroke-opacity=".35" stroke-width="1.5" pointer-events="none"/>`;}
  const hang=list.filter(isHung).sort((a,c)=>(isLight(a)-isLight(c))||a.y-c.y);for(const it of hang)g+=drawIt(it);
  // labels that fit
  const pr=it=>it.id===selId?0:isRig(it)?1:['person','kit','keys','piano','pulpit','ledwall','screen'].includes(TYPES[it.t].shape)?2:isLight(it)?5:TYPES[it.t].input?6:3,names=[],keep=[];
  if(!o&&e.walls)keep.push({x0:X(R.x0),x1:X(R.x1),y0:X(-top)-6,y1:X(-top)+6,k:12},{x0:X(R.x0)-6,x1:X(R.x0)+6,y0:X(-top),y1:0,k:12},{x0:X(R.x1)-6,x1:X(R.x1)+6,y0:X(-top),y1:0,k:12});
  if(p.view.titleBlock)keep.push({x0:X(B.x0),y0:X(B.y0),x1:X(B.x0)+X(b.w)*.45,y1:X(B.y0)+titleH()*70,k:40});
  for(const it of [...list].sort((a,c)=>pr(a)-pr(c))){const d=TYPES[it.t];if(it.showLabel===false||!it.label||['ledwall','pews','seats','riser'].includes(d.shape)||(d.input&&it.id!==selId))continue;const q=zOf(it);const t=isLight(it)?(it.unit||''):isRig(it)?`${it.label} · ${fmtLen(+it.z||0)}`:it.label;if(!t)continue;const f=isLight(it)?fs*.8:fs,w=nameWidth(t,f),x=X(it.x),y=-(q.z1*100)-f*.8-(d.input?6:0),L=halfExtent(it).x*2,low=-(q.z0*100)+f*.8,at=[];
    if(isRig(it)&&L>w*2)for(const k of [0,-.17,.17,-.33,.33])at.push([x+L*k,y,Math.abs(k)*3],[x+L*k,-(q.z0+q.z1)*50,1.5+Math.abs(k)*3],[x+L*k,low,2+Math.abs(k)*3]);
    for(let i=0;i<3;i++)at.push([x,y-i*f*1.3,i*2],[x-w*.4,y-i*f*1.3,1+i*2],[x+w*.4,y-i*f*1.3,1+i*2]);if(isHung(it))at.push([x,low,1.5]);
    names.push({it,t,f,w,h:f*1.15,at});}
  const spots=placeNames(names,keep,{x0:X(B.x0)-20,y0:X(B.y0),x1:X(B.x1)+20,y1:X(.3)}),used=[];
  names.forEach((n,i)=>{const a=spots[i];if(!a)return;const bx=[a[0]-n.w/2,a[1]-n.h/2,a[0]+n.w/2,a[1]+n.h/2];if(used.some(u=>bx[0]<u[2]&&bx[2]>u[0]&&bx[1]<u[3]&&bx[3]>u[1]))return;used.push(bx); // no room at all: leave it out, the plan has it
    g+=`<text x="${r2(a[0])}" y="${r2(a[1])}" font-size="${r2(n.f)}" font-weight="600" fill="#1d2433" stroke="#fbfbf8" stroke-width="${r2(n.f*.25)}" paint-order="stroke" text-anchor="middle" dominant-baseline="central" font-family="${LABEL_FONT}" pointer-events="none">${esc(n.t)}</text>`;});
  // height ruler
  if(p.view.dims){const u=U(),st=u>1?(B.z*u>24?4:2):1,rx=X(Math.min(R.x0,b.x0,B.x0+.9))-30;let l='';for(let v=0;v/u<=B.z+.01;v+=st){const y=-v/u*100;l+=`<line x1="${rx-12}" x2="${rx}" y1="${y}" y2="${y}" stroke="#8a93a3" stroke-width="2"/><text x="${rx-17}" y="${y}" font-size="${fs*.72}" fill="#4a5364" text-anchor="end" dominant-baseline="central" font-family="${MONO_FONT}">${v}</text>`;}
    g+=`<line x1="${rx}" x2="${rx}" y1="0" y2="${X(-B.z)}" stroke="#8a93a3" stroke-width="2"/>${l}<text x="${rx-8}" y="${fs*1.3}" font-size="${fs*.72}" fill="#4a5364" text-anchor="end" font-family="${MONO_FONT}">${plot.units}</text>`;
    g+=`<g stroke="#8a93a3" stroke-width="2"><path d="M${X(b.x0)},${fs*1.5} H${X(b.x1)} M${X(b.x0)},${fs*1.1} v${fs*.8} M${X(b.x1)},${fs*1.1} v${fs*.8}" fill="none"/></g><text x="${X((b.x0+b.x1)/2)}" y="${fs*2.5}" font-size="${fs*.8}" fill="#4a5364" text-anchor="middle" font-family="${MONO_FONT}">${fmtLen(b.w)} wide · deck ${fmtLen(H)} high</text>`;}
  if(p.view.titleBlock){const th=titleH()*100,tx=X(B.x0)+th*.12,ty=X(B.y0);g+=`<text x="${tx}" y="${ty+th*.36}" font-size="${th*.36}" font-weight="700" fill="#1d2433" font-family="${LABEL_FONT}">${esc(p.name||'Stage plot')}</text><text x="${tx}" y="${ty+th*.64}" font-size="${th*.17}" fill="#4a5364" font-family="${LABEL_FONT}">${esc([p.event,p.date,'Audience view, front elevation'].filter(Boolean).join('  ·  '))}</text>`;}
  if(withSel){const it=sel();if(it&&!FLAT.includes(TYPES[it.t].shape)){const k=1/pxPerCm(),h=halfExtent(it),q=zOf(it),pd=6*k;g+=`<rect x="${X(it.x)-h.x-pd}" y="${X(-q.z1)-pd}" width="${2*h.x+2*pd}" height="${(q.z1-q.z0)*100+2*pd}" fill="none" stroke="#3f7300" stroke-width="${2*k}" stroke-dasharray="${6*k} ${4*k}" pointer-events="none"/>`;
      if(isLight(it)){const a=aimPos(it),lp=lightPos(it);g+=aimSVG(X(lp.x),X(-lp.z),X(a.x),X(-a.z),k);}}}
  return g;}

/* ---------- Views ---------- */
let V3=null,v3v='seat',v3fail=false;
const HINTS={plan:'Click gear to add it. Drag to move. Drag empty space to pan, scroll to zoom. <span class="kbd">R</span> rotates, <span class="kbd">Del</span> removes.',
  front:'Seen straight on from the house. Drag sideways to move. Drag hanging gear up or down to set its height.',
  '3d':'',rider:'',photo:''};
const HINT3={seat:'Drag to look around, scroll to zoom. Arrow keys move your seat, or drag the eye marker in the Top view.',back:'Drag to look around, scroll to zoom.',performer:'What the performers see. Drag to look around.',orbit:'Drag to turn, scroll to zoom, Shift+drag to slide. Click an item to select it, then drag it to move it.'};
const API3={get plot(){return plot;},TYPES,HZ:()=>HZ,zOf,walkZ,toPlan,seatFlip,isHung,isLight,isRig,lightPos,beamEnd,kindOf:i=>gearKind(i),gel,lum,stagePoly,roomPoly,SB,stageH,ceilH,polyBounds,polyArea,offsetPoly,stepRect,stepZ,audTop,rakeZ,seatPos,eyeH,pip,FLAT};
function ensure3d(){if(V3||v3fail)return V3;try{V3=window.StageView3D.create($('#v3host'),{
    pick(id){if(shapeEdit)return;selId=id;V3.select(id);renderHeader();renderLists();showInspTab(id?'item':'plot');},
    grab(id){const it=plot.items.find(i=>i.id===id);return {it,x:it.x,y:it.y,rig:grabRig(it)};},
    move(s,dx,dy){if(s.it.lock)return;s.it.x=r2(snapV(s.x+dx));s.it.y=r2(snapV(s.y+dy));carry(s.it,s.rig.from,s.rig.list);s.moved=true;renderSheet();syncInspPos();},
    drop(){const it=sel();if(it)snapToRig(it);commit();renderSheet();renderLists();},
    seat(dx,dy){const s=seatPos();plot.cam.x=r2(s.x+dx);plot.cam.y=r2(s.y+dy);commit();renderSheet();}});V3.setView(v3v);}
  catch(e){v3fail=true;console.error(e);}return V3;}
function view3d(){if(!ensure3d()){$('#v3msg').hidden=false;return;}V3.update(API3,selId);}
function setMode(m,v){if(mode==='plan'||mode==='front')vbs[mode]=vb;if(shapeEdit&&m!=='plan'){shapeEdit=null;ptSel=-1;}
  mode=m;if(m==='3d'){v3v=v||v3v;}const two=m==='plan'||m==='front';
  svg.style.display=two?'':'none';$('#v3host').hidden=m!=='3d';$('#photoHost').hidden=m!=='photo';if(m!=='photo')PH.walk=null;$('#rider').hidden=m!=='rider';$('.zoom').hidden=m==='rider';
  $('#hint').hidden=m==='rider';$('#hint').innerHTML=m==='3d'?(HINT3[v3v]||HINT3.orbit):HINTS[m];$('#hint').classList.toggle('dark',m==='3d');
  if(two){if(vbs[m]){vb=vbs[m];const cw=svg.clientWidth,ch=svg.clientHeight;if(cw&&ch){const h=vb.w/(cw/ch);vb={...vb,y:vb.y+(vb.h-h)/2,h};}renderSheet();}else fit();}
  if(m==='3d'){ensure3d();if(V3){V3.setView(v3v);V3.size();}renderSheet();}
  if(m==='photo')fit();
  syncViewbar();$('#tabPlot').textContent=m==='rider'?'Rider details':'Plot settings';if(m==='rider'){inspTab='plot';renderRider();}showInspTab(inspTab);}
function syncViewbar(){const aud=['seat','back','performer'].includes(v3v);const k=mode==='3d'?(aud?'a3':'m3'):mode;
  document.querySelectorAll('#viewSeg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===k));
  const V=plot.view;let h='';const c=(id,l,on)=>`<label class="check"><input type="checkbox" data-vk="${id}" ${on?'checked':''}> ${l}</label>`;
  if(mode==='plan'||mode==='front')h=c('lx','Lighting',V.lx)+(V.lx?c('beams','Beams',V.beams):'')+(shapeEdit?`<button class="btn primary" type="button" id="doneShape">Done shaping</button>`:'');
  else if(mode==='3d'){const vs=aud?[['seat','My seat'],['back','Back, raised'],['performer','From the stage']]:[['orbit','Overview'],['side','Side'],['top','Above']];
    h=`<div class="seg sm" role="group" aria-label="Camera">${vs.map(([a,l])=>`<button type="button" data-cam="${a}" aria-pressed="${v3v===a}">${l}</button>`).join('')}</div>`+
    `<label class="slide">${plot.venue==='outdoor'?'Daylight':'House lights'}<input type="range" data-vr="house" min="0" max="100" value="${V.house}"></label><label class="slide">Haze<input type="range" data-vr="haze" min="0" max="100" value="${V.haze}"></label>`+c('beams','Beams',V.beams)+c('crowd','Audience',V.crowd)+c('tags','Names',V.tags);
    if(!lights().length)h+=`<button class="btn" type="button" id="vbRig">Add example lights</button>`;}
  else if(mode==='photo')h=photoBar();
  else if(mode==='rider')h=`<div class="group"><button class="btn" type="button" data-rx="pdf">PDF</button><button class="btn" type="button" data-rx="docx">Word</button><button class="btn" type="button" data-rx="print">Print</button><button class="btn" type="button" data-rx="copy">Copy text</button><button class="btn" type="button" data-rx="palette">${RP}…</button></div>`;
  $('#viewCtl').innerHTML=h;}
$('#viewSeg').addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(!b)return;const v=b.dataset.v;if(v==='a3')setMode('3d','seat');else if(v==='m3')setMode('3d','orbit');else setMode(v);});
$('#viewCtl').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.cam)setMode('3d',b.dataset.cam);else if(b.id==='doneShape'){setShapeEdit(null);syncViewbar();}else if(b.id==='vbRig')addRig();else if(b.dataset.rx)riderOut(b.dataset.rx);});
$('#viewCtl').addEventListener('input',e=>{const t=e.target;if(t.dataset.vr){plot.view[t.dataset.vr]=+t.value;renderSheet();}});
$('#viewCtl').addEventListener('change',e=>{const t=e.target;if(t.dataset.vk){plot.view[t.dataset.vk]=t.checked;commit();renderSheet();syncViewbar();}else if(t.dataset.vr)commit();});

/* ---------- Lighting in the inspector and lists ---------- */
function lightFields(it,d){const f=U(),tg=aimTargets();
  return `${chk('iOn','Light is on',it.on!==false)}<div class="field"><span class="lbl">Light colour</span><div class="swatches">${GELS.map(c=>`<button type="button" class="sw" data-gel="${c}" aria-pressed="${gel(it)===c}" title="${c}" aria-label="Light colour ${c}" style="background:${c}"></button>`).join('')}<input type="color" id="iGel" value="${esc(gel(it))}" aria-label="Pick any light colour" title="Pick any light colour"></div></div>`+
  `<div class="field"><label for="iInt">Intensity (%)</label><div class="range"><input type="range" id="iInt" min="0" max="100" value="${it.int==null?100:it.int}"></div></div>`+
  `<div class="row2">${num('iBeam','Beam angle (°)',it.beam,1,1)}<div class="field"><label for="iMount">Mounted on</label><select id="iMount">${selOpts(['Truss','Stand','Floor'],it.mount)}</select></div></div>`+
  `<h4>Aim</h4><div class="field"><label for="iAim">Point at</label><select id="iAim">${selOpts([['','Choose a target…'],['centre','Centre stage'],['down','Straight down'],['aud','The audience'],['back','Back wall'],...tg.map(t=>[t.id,t.label])],'')}</select></div>`+
  `<div class="row3">${num('iAx','Across',r2((it.ax==null?it.x:it.ax)*f),.1)}${num('iAy','Back',r2((it.ay==null?it.y:it.ay)*f),.1)}${num('iAz','Height',r2((it.az||0)*f),.1,0)}</div>`+
  `<h4>Control</h4><div class="row3">${txt('iUnit','Unit no.',it.unit)}${num('iUni','Universe',it.uni||1,1,1)}${txt('iAddr','DMX start',it.addr)}</div><div class="row2">${num('iDmx','DMX channels',it.dmx||0,1,0)}${num('iWatts','Power (W)',it.watts||0,10,0)}</div>`+modelField(it);}
function bindLight(it,d,bind){const f=U(),n=e=>parseFloat(e.value);
  bind('iOn',e=>{it.on=e.checked;},'change');bind('iGel',e=>{it.gel=e.value;});bind('iInt',e=>{it.int=+e.value;});bind('iBeam',e=>{if(n(e)>0&&n(e)<170)it.beam=n(e);});
  bind('iMount',e=>{it.mount=e.value;if(e.value!=='Floor'&&!(it.z>0))it.z=e.value==='Stand'?2.5:4;setTimeout(()=>{renderInspector();},0);},'change');
  bind('iAim',e=>{if(e.value){setAim(it,e.value);syncInspPos();}},'change');
  bind('iAx',e=>{if(!isNaN(n(e))){it.ax=r2(n(e)/f);if(it.ay==null)it.ay=it.y;}});bind('iAy',e=>{if(!isNaN(n(e))){it.ay=r2(n(e)/f);if(it.ax==null)it.ax=it.x;}});bind('iAz',e=>{if(n(e)>=0)it.az=r2(n(e)/f);});
  bind('iUnit',e=>{it.unit=e.value.trim();});bind('iUni',e=>{if(n(e)>=1)it.uni=Math.round(n(e));});bind('iAddr',e=>{const v=parseInt(e.value,10);it.addr=v>0&&v<=512?v:'';});bind('iDmx',e=>{if(n(e)>=0)it.dmx=Math.round(n(e));});bind('iWatts',e=>{if(n(e)>=0)it.watts=n(e);});
  bind('iModel',e=>{setModel(it,e.value);setTimeout(()=>{renderInspector();renderLists();},0);},'change');
  const all=$('#iModelAll');if(all)all.onclick=()=>{for(const i of lights())if(i.t===it.t&&i!==it&&!sqGiven(i)){i.model=it.model;i.dmx=it.dmx;}commit();renderSheet();renderLists();renderInspector();};
  $('#inspBody').querySelectorAll('[data-gel]').forEach(b=>b.onclick=()=>{it.gel=b.dataset.gel;commit();renderSheet();renderInspector();renderLists();});}
const LXF=['unit','gel','beam','uni','addr','dmx','watts','trim','on'];
const LXH=['Unit','Fixture','Type','Mounted','Height','Colour','Beam','Universe','DMX','Channels','Watts','Notes'];
const lxRows=()=>lights().map((it,i)=>({it,i})).sort((a,b)=>chNum(a.it.unit)-chNum(b.it.unit)||a.i-b.i).map(a=>a.it);
const lxCells=i=>[i.unit||'',i.label,TYPES[i.t].name,i.mount,i.mount==='Floor'?'Floor':fmtLen(+i.z||0),gel(i),i.beam+'°',i.uni||1,i.addr||'',i.dmx||0,i.watts||0,i.notes||''];
function lxEdit(it,f,el){const v=parseFloat(el.value);if(f==='on')it.on=el.checked;else if(f==='unit')it.unit=el.value.trim();else if(f==='gel')it.gel=el.value;else if(f==='trim'){if(v>=0)it.z=r2(v/U());}else if(f==='addr')it.addr=v>0&&v<=512?Math.round(v):'';else if(v>=0)it[f]=v;}
function renderLx(){const rows=lxRows(),body=$('#listBody');if(!rows.length){body.innerHTML='<p class="empty">No lights yet. Add fixtures from the Lighting section of the palette, or <button class="btn" type="button" id="lxRig">Add an example rig</button> sized to your stage.</p>';$('#lxRig').onclick=addRig;return;}
  const bad=dmxClash(),W=rows.reduce((a,i)=>a+(+i.watts||0),0);const inp=(it,f,v,w,t)=>`<input type="text" data-f="${f}" value="${esc(v)}" aria-label="${t} for ${esc(it.label)}" style="width:${w}px;min-width:0" ${t!=='Unit'?'inputmode="decimal"':''}>`;
  body.innerHTML=`<table><thead><tr><th>Unit</th><th>Fixture</th><th>Type</th><th>On</th><th>Colour</th><th>Beam °</th><th>Height (${plot.units})</th><th>Univ.</th><th>DMX</th><th>Ch.</th><th>Watts</th><th>Notes</th></tr></thead><tbody>${rows.map(it=>`<tr data-row="${it.id}" class="${it.id===selId?'sel':''}"><td class="ch">${inp(it,'unit',it.unit,52,'Unit')}</td><td><input type="text" data-f="label" value="${esc(it.label)}" aria-label="Fixture name"></td><td><span class="typechip">${esc(TYPES[it.t].name)}</span></td><td><input type="checkbox" data-f="on" ${it.on!==false?'checked':''} aria-label="On"></td><td><input type="color" data-f="gel" value="${esc(gel(it))}" aria-label="Light colour"></td><td>${inp(it,'beam',it.beam,44,'Beam')}</td><td>${it.mount==='Floor'?'<span class="typechip">Floor</span>':inp(it,'trim',r2((+it.z||0)*U()),52,'Height')}</td><td>${inp(it,'uni',it.uni||1,40,'Universe')}</td><td class="${bad.has(it.id)?'clash':''}" ${bad.has(it.id)?'title="Overlaps another fixture, or runs past 512"':''}>${inp(it,'addr',it.addr||'',48,'DMX start')}</td><td>${inp(it,'dmx',it.dmx||0,44,'DMX channels')}</td><td>${inp(it,'watts',it.watts||0,56,'Watts')}</td><td><input type="text" data-f="notes" value="${esc(it.notes)}" aria-label="Notes"></td></tr>`).join('')}</tbody></table><p class="note pad">${rows.length} fixture${rows.length>1?'s':''} · ${(W/1000).toFixed(1)} kW in total. Watts and channel counts start as typical figures; replace them with the ones in your fixtures’ manuals.${bad.size?' <b class="bad">DMX addresses in red overlap.</b>':''}</p>`;}
$('#tabLx').onclick=()=>{listTab='lx';renderLists();};
$('#autoLx').onclick=()=>{const n=patchLights();if(!n){toast('Every light already has a number and address.');return;}commit();renderAll();toast('Lights numbered and DMX addresses filled in. Existing ones were kept.');};

/* ---------- Plot settings: stage, room, surroundings ---------- */
function plotSettings(body,f){
  if(mode==='rider'){riderForm(body);return;}
  if(mode==='photo'){photoForm(body);return;}
  const p=plot,s=p.stage,e=p.env,K=p.look,o=p.venue==='outdoor',b=SB();
  const colr=(k,label,def)=>`<div class="colr"><input type="color" id="k_${k}" value="${esc(K[k]||def)}"><label for="k_${k}">${label}</label>${K[k]?`<button type="button" class="lnk" data-kr="${k}">Reset</button>`:''}</div>`;
  const TX=[['plain','Plain'],['wood','Wood boards'],['carpet','Carpet'],['tiles','Tiles'],['check','Checkered']];
  let h=`<div class="form">`;
  h+=`<div class="row2">${txt('pEvent','Event',p.event,'e.g. Sunday worship')}<div class="field"><label for="pDate">Date</label><input type="date" id="pDate" value="${esc(p.date)}"></div></div>`;
  h+=`<div class="field"><label for="pNotes">Notes (first line prints under the title)</label><textarea id="pNotes">${esc(p.notes)}</textarea></div>`;
  h+=`<h4>Stage</h4><div class="field"><label for="sShape">Shape</label><select id="sShape">${selOpts(SHAPES,s.pts?(s.shape||'custom'):'rect')}</select></div><button class="btn" type="button" id="editStage">${shapeEdit==='stage'?'Done shaping the stage':'Drag the stage corners'}</button>`;
  h+=`<div class="row2">${num('sW','Width ('+p.units+')',r2(b.w*f),.5,1)}${num('sD','Depth ('+p.units+')',r2((s.pts?b.h:s.d)*f),.5,1)}</div>`;
  if(!s.pts)h+=`<div class="row2">${num('sTW','Thrust width',r2(s.thrustW*f),.5,0)}${num('sTD','Thrust depth',r2(s.thrustD*f),.5,0)}</div>`;
  h+=txt('sHeight','Deck height (printed, and used in 3D)',s.height,'e.g. 1.2 m or 4 ft');
  h+=`<div class="row2">${num('sSteps','Steps down',s.steps,1,0)}${num('sStepD','Step depth',r2(s.stepD*f),.05,.1)}</div>`;
  if(s.steps>0){h+=chk('sWrap','Steps go all the way round',s.stepWrap);if(!s.stepWrap)h+=`<div class="row2">${num('sStepW','Steps width (0 = full)',r2((s.stepW||0)*f),.5,0)}${s.stepW>0?`<div class="field"><label for="sStepX">From stage right edge</label><input type="number" id="sStepX" step=".1" value="${s.stepX===''||s.stepX==null?r2((b.w-s.stepW)/2*f):r2(s.stepX*f)}"></div>`:''}</div>`;}
  h+=`<div class="row2">${colr('deck','Deck','#6d6a64')}${colr('step','Steps','#8a867d')}</div><div class="field"><label for="k_deckTex">Stage surface (3D)</label><select id="k_deckTex">${selOpts(TX,K.deckTex)}</select></div>`;
  h+=`<h4>${o?'Site and surroundings':'Room and surroundings'}</h4><button class="btn" type="button" id="editRoom">${shapeEdit==='room'?'Done shaping':(o?'Drag the site outline':'Drag the room walls')}</button>`;
  if(e.pts)h+=`<p class="note">Custom outline in use. <button type="button" class="lnk" id="roomReset">Go back to a rectangle</button></p><div class="field"><label for="eShape">Change outline to</label><select id="eShape">${selOpts([['','Keep my outline'],...SHAPES.filter(x=>x[0]!=='custom')],'')}</select></div>`;
  else h+=`<div class="row3">${num('eSur','Space at sides',r2(e.surround*f),.5,0)}${num('eBeh','Behind stage',r2(e.behind*f),.5,0)}${num('eAud','Audience depth',r2(e.audience*f),1,1)}</div>`;
  h+=`<div class="row2">${num('eCeil',o?'Roof height':'Ceiling height',r2(ceilH()*f),.1,1)}${num('eRake','Floor rise to the back',r2((e.rake||0)*f),.1,0)}</div>`;
  h+=txt('eAudL','Audience label',e.audienceLabel);
  const dirOpts=[['','None'],['from upstage','From upstage'],['from downstage','From downstage'],['from stage left','From stage left'],['from stage right','From stage right']];
  if(o)h+=`${chk('eCan','Canopy or roof over the stage',e.canopy)}<div class="field"><label for="eLight">Time of day (3D)</label><select id="eLight">${selOpts([['day','Day'],['dusk','Dusk'],['night','Night']],e.light==='room'?'day':e.light)}</select></div><div class="row2"><div class="field"><label for="eWind">Prevailing wind</label><select id="eWind">${selOpts(dirOpts,e.wind)}</select></div><div class="field"><label for="eSun">Sun during the event</label><select id="eSun">${selOpts(dirOpts,e.sun)}</select></div></div><div class="row2">${colr('aud','Audience area','#86a062')}${colr('ground','Ground','#7f9560')}</div>`;
  else h+=`${chk('eWalls','Draw room walls',e.walls)}<div class="row2">${colr('wall','Walls','#a79f90')}${colr('back','Wall behind stage','#a79f90')}</div><div class="row2">${colr('aud','Floor','#8d7d69')}${colr('ground','Outside','#1a1a18')}</div>`;
  h+=`<div class="field"><label for="k_audTex">${o?'Ground':'Floor'} surface (3D)</label><select id="k_audTex">${selOpts(TX,K.audTex)}</select></div>`;
  h+=`<h4>Audience seat for the 3D view</h4><div class="row3">${num('cX','Across',r2(seatPos().x*f),.5)}${num('cY','Back',r2(seatPos().y*f),.5)}${num('cE','Eye height',r2(eyeH()*f),.05,.3)}</div>`;
  h+=`<h4>Lighting</h4><button class="btn" type="button" id="pRig">Add an example rig for this stage</button>`;
  h+=`<h4>Drawing</h4><div class="row2"><div class="field"><label for="pUnits">Units</label><select id="pUnits">${selOpts([['m','Metres'],['ft','Feet']],p.units)}</select></div>${num('vLbl','Label size (cm)',Math.round(p.view.labelSize*100),1,8)}</div>`;
  h+=`<div class="row2">${num('gSize','Grid every ('+p.units+')',r2(p.grid.size*f),.5,0)}${num('gSnap','Snap to ('+p.units+')',r2(p.grid.snap*f),.05,0)}</div>`;
  h+=`${chk('gShow','Show grid on stage',p.grid.show)}${chk('vDims','Show dimensions',p.view.dims)}${chk('vTitle','Show title block',p.view.titleBlock)}`;
  h+=`<p class="note">Plots are drawn from the audience: stage right is on the left. Build the rest of the space from Room &amp; seating, Space and Outdoor in the palette: walls, doors, pillars, balconies, boxes of any size, buildings, trees and more. Give any item a height to see it right in the audience and 3D views.</p></div>`;
  body.innerHTML=h;
  const B=(id,fn,ev)=>{const el=$('#'+id);if(!el)return;el.addEventListener(ev||'input',()=>{fn(el);renderSheet();});el.addEventListener('change',()=>{commit();if(ev==='change'||el.type==='checkbox'||el.type==='color')renderInspector();});};
  const L=(id,key,obj,min)=>B(id,el=>{const v=parseFloat(el.value);if(!isNaN(v)&&v>=(min||0))obj[key]=r2(v/f);});
  const scale=ax=>el=>{const v=parseFloat(el.value)/f;if(!(v>=.5))return;if(s.pts){const q=SB(),k=v/(ax==='x'?q.w:q.h),z=ax==='x'?q.x0:q.y0;s.pts.forEach(p=>{p[ax]=r2(z+(p[ax]-z)*k);});}s[ax==='x'?'w':'d']=r2(v);};
  B('pEvent',el=>{p.event=el.value;});B('pDate',el=>{p.date=el.value;});B('pNotes',el=>{p.notes=el.value;});
  B('sShape',el=>{const k=el.value;if(k==='rect'){s.pts=null;s.shape='rect';s.thrustW=s.thrustD=0;s.w=r2(b.w);s.d=r2(b.h);}else if(k==='custom'){s.pts=stagePoly().map(q=>({...q}));s.shape=k;setTimeout(()=>{setShapeEdit('stage');syncViewbar();},0);}else{s.pts=shapePreset(k,b);s.shape=k;}},'change');
  $('#editStage').onclick=()=>{setShapeEdit(shapeEdit==='stage'?null:'stage');syncViewbar();};$('#editRoom').onclick=()=>{setShapeEdit(shapeEdit==='room'?null:'room');syncViewbar();};
  B('eShape',el=>{if(el.value)e.pts=shapePreset(el.value,polyBounds(roomPoly()));},'change');if($('#roomReset'))$('#roomReset').onclick=()=>{e.pts=null;if(shapeEdit==='room')shapeEdit=null;commit();renderAll();fit();};
  B('sW',scale('x'));B('sD',scale('y'));L('sTW','thrustW',s);L('sTD','thrustD',s);B('sSteps',el=>{const v=parseInt(el.value,10);if(v>=0&&v<=12)s.steps=v;},'change');L('sStepD','stepD',s,.1);B('sHeight',el=>{s.height=el.value;});B('sWrap',el=>{s.stepWrap=el.checked;},'change');B('sStepW',el=>{const v=parseFloat(el.value);if(v>=0)s.stepW=r2(v/f);},'change');B('sStepX',el=>{const v=parseFloat(el.value);if(!isNaN(v))s.stepX=r2(v/f);});
  L('eSur','surround',e);L('eBeh','behind',e);L('eAud','audience',e,1);L('eCeil','ceil',e,1);L('eRake','rake',e);B('eAudL',el=>{e.audienceLabel=el.value;});
  B('eCan',el=>{e.canopy=el.checked;},'change');B('eWalls',el=>{e.walls=el.checked;},'change');B('eWind',el=>{e.wind=el.value;},'change');B('eSun',el=>{e.sun=el.value;},'change');B('eLight',el=>{e.light=el.value;},'change');
  for(const k of ['deck','step','wall','back','aud','ground'])B('k_'+k,el=>{K[k]=el.value;});for(const k of ['deckTex','audTex'])B('k_'+k,el=>{K[k]=el.value;},'change');body.querySelectorAll('[data-kr]').forEach(x=>x.onclick=()=>{K[x.dataset.kr]='';commit();renderAll();});
  const cam=(id,k)=>B(id,el=>{const v=parseFloat(el.value);if(isNaN(v))return;const q=seatPos();p.cam.x=q.x;p.cam.y=q.y;p.cam[k]=r2(v/f);});cam('cX','x');cam('cY','y');cam('cE','eye');
  $('#pRig').onclick=addRig;
  B('pUnits',el=>{p.units=el.value;},'change');B('vLbl',el=>{const v=parseFloat(el.value);if(v>=4&&v<=200)p.view.labelSize=v/100;});
  L('gSize','size',p.grid);L('gSnap','snap',p.grid);B('gShow',el=>{p.grid.show=el.checked;},'change');B('vDims',el=>{p.view.dims=el.checked;},'change');B('vTitle',el=>{p.view.titleBlock=el.checked;},'change');
}

/* ---------- Gear library: built-in items plus the user's own, editable without a new build ---------- */
const LS_GEAR='msp.stagep.gear.v1',BUILTIN={};let gearDb={v:1,items:{}};
const hex=(c,d)=>/^#[0-9a-f]{6}$/i.test(c||'')?c:(d||'');
const fin=(v,d,a,b)=>{const n=typeof v==='number'?v:parseFloat(v);return isFinite(n)?clamp(n,a==null?-1e4:a,b==null?1e4:b):d;};
function cleanGear(key,g){const base=BUILTIN[g&&g.base]||BUILTIN[key];if(!base||!/^[\w-]{1,60}$/.test(key))return null;
  const o=Object.assign({},base,{key,base:base.key,name:String(g.name||base.name).slice(0,60),cat:String(g.cat||base.cat).slice(0,40),label:String(g.label==null?(g.name||base.label):g.label).slice(0,60),make:String(g.make||'').slice(0,120),
    w:fin(g.w,base.w,.02,200),h:fin(g.h,base.h,.02,200),tall:fin(g.tall,base.tall,.01,60),color:hex(g.color,base.color),hidden:!!g.hidden,custom:true});
  if(base.hang||base.light)o.z=fin(g.z,base.z||3,0,60);if(base.light){o.beam=fin(g.beam,base.beam,1,160);o.dmx=Math.round(fin(g.dmx,base.dmx,0,512));o.watts=fin(g.watts,base.watts,0,1e5);o.gel=hex(g.gel,base.gel);}
  if(g.rider){Object.assign(o,{rider:String(g.rider).slice(0,60),qty:Math.round(fin(g.qty,1,1,200)),p48:!!g.p48});for(const k of ['ch','mix','notes','stand'])o[k]=str(g[k],base[k]).slice(0,200);}return o;}
const packGear=d=>{const o={base:d.base,name:d.name,cat:d.cat,label:d.label,make:d.make||'',w:d.w,h:d.h,tall:d.tall,color:d.color};if(d.z!=null)o.z=d.z;if(d.light)Object.assign(o,{beam:d.beam,dmx:d.dmx,watts:d.watts,gel:d.gel});if(d.rider)for(const k of ['rider','qty','ch','stand','p48','mix','notes'])if(d[k])o[k]=d[k];if(d.hidden)o.hidden=true;return o;};
function applyGear(){for(const k in TYPES)if(!BUILTIN[k]){if(!TYPES[k].fromPlot)delete TYPES[k];}else TYPES[k]=BUILTIN[k];for(const k in gearDb.items){const d=cleanGear(k,gearDb.items[k]);if(d)TYPES[k]=d;}for(const k in TYPES)if(!CATS.includes(TYPES[k].cat))CATS.unshift(TYPES[k].cat);}
function loadGear(){for(const k in TYPES)BUILTIN[k]=Object.freeze(Object.assign({},TYPES[k]));try{const g=JSON.parse(lsGet(LS_GEAR)||'null');if(g&&g.items)gearDb=g;}catch(e){}applyGear();}
function saveGear(){const s=JSON.stringify(gearDb);lsSet(LS_GEAR,s);if(lsGet(LS_GEAR)!==s)toast('This browser would not store the library. Export it to keep it.');applyGear();
  const keep=plot.items.filter(i=>!TYPES[i.t]);for(const i of keep){const d=cleanGear(i.t,(plot.gear||{})[i.t]||{});if(d)TYPES[i.t]=Object.assign(d,{fromPlot:true});}renderPalette();renderAll();}
function adoptGear(g){if(!g)return;for(const k in g)if(!TYPES[k]){const d=cleanGear(k,g[k]);if(d)TYPES[k]=Object.assign(d,{fromPlot:true});}}
/* Gear that only came along with the last plot leaves with it, unless the next plot has it on stage and doesn't bring its own copy. */
function dropGear(p){const g=obj(obj(p).gear),on=new Set((Array.isArray(obj(p).items)?p.items:[]).map(i=>i&&i.t)),gone={};for(const k in TYPES)if(TYPES[k].fromPlot&&(own(g,k)||!on.has(k))){gone[k]=TYPES[k];delete TYPES[k];}return gone;}
function stampGear(){const g={};for(const i of plot.items){const d=TYPES[i.t];if(d&&d.custom&&!BUILTIN[i.t])g[i.t]=packGear(d);}plot.gear=g;}
let gearQ='',gearOnly=false;
function openGear(){openModal('Gear library',`<p class="note">Everything in the palette lives here. Change a built-in item, add your own, or bring in a list. Changes stay in this browser, and gear used on a plot travels inside its plot file.</p><div class="group"><button class="btn primary" type="button" id="gNew">New item</button><button class="btn" type="button" id="gImp">Import…</button><button class="btn" type="button" id="gRider">From a tech rider…</button><button class="btn" type="button" id="gJ">Export library file</button><button class="btn" type="button" id="gC">Export spreadsheet (CSV)</button></div><input type="file" id="gFile" accept=".json,.csv,application/json,text/csv" hidden><div class="gfind"><input type="search" id="gQ" placeholder="Find gear…" aria-label="Find gear in library" value="${esc(gearQ)}"><label class="check"><input type="checkbox" id="gMine" ${gearOnly?'checked':''}> Only mine</label></div><div class="lib" id="gList"></div>`);
  $('.modal').classList.add('wide');gearList();$('#gNew').onclick=()=>gearEditor(null,null);$('#gRider').onclick=openRiderPalette;$('#gImp').onclick=()=>$('#gFile').click();$('#gQ').oninput=e=>{gearQ=e.target.value;gearList();};$('#gMine').onchange=e=>{gearOnly=e.target.checked;gearList();};
  $('#gJ').onclick=()=>offer('msp-stagem-gear.json',JSON.stringify({app:'MSP StageM',kind:'gear',v:1,items:gearDb.items},null,1));$('#gC').onclick=()=>offer('msp-stagem-gear.csv','\ufeff'+gearCSV());
  $('#gFile').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const n=importGear(String(r.result),/\.csv$/i.test(f.name));saveGear();gearList();toast(`${n.add} added, ${n.upd} updated${n.skip?', '+n.skip+' skipped':''}.`);}catch(err){toast(err&&err.message==='empty'?'No gear found in that file.':'That file could not be read as a gear list.');}};r.readAsText(f);e.target.value='';};
  $('#gList').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k;if(b.dataset.a==='edit')gearEditor(k,null);else if(b.dataset.a==='copy')gearEditor(null,null,k);else if(b.dataset.a==='hide'){const d=TYPES[k];gearDb.items[k]=Object.assign(packGear(Object.assign({base:k},d)),{hidden:!d.hidden});if(d.hidden)delete gearDb.items[k].hidden;saveGear();gearList();}
    else if(b.dataset.a==='del'){if(!b.dataset.sure){b.dataset.sure=1;b.textContent=BUILTIN[k]?'Confirm reset':'Confirm delete';return;}delete gearDb.items[k];saveGear();gearList();toast(BUILTIN[k]?'Back to the original.':'Deleted from the library. Copies already on this plot stay.');}};}
function gearList(){const q=gearQ.trim().toLowerCase(),f=U();const L=Object.values(TYPES).filter(d=>(!gearOnly||gearDb.items[d.key])&&(!q||(d.name+' '+d.cat+' '+(d.make||'')+' '+(d.rider||'')).toLowerCase().includes(q)));
  $('#gList').innerHTML=L.length?L.map(d=>{const m=!!gearDb.items[d.key],b=!!BUILTIN[d.key];return `<div class="libitem gear"><span class="gicon">${palIcon(d.key)}</span><div style="min-width:0"><div class="name">${esc(d.name)}${m?`<span class="pill mine">${b?'Changed':'Mine'}</span>`:d.fromPlot?'<span class="pill in">From plot</span>':''}${d.hidden?'<span class="pill in">Hidden</span>':''}</div><div class="meta">${d.rider?'Rider: '+esc(d.rider)+' · ':''}${esc(d.cat)} · ${r2(d.w*f)} × ${r2(d.h*f)} × ${r2((d.tall||0)*f)} ${plot.units}${d.light?` · ${d.beam}° · ${d.dmx} ch · ${d.watts} W`:''}${d.make?' · '+esc(d.make):''}</div></div><div class="group"><button class="btn" type="button" data-a="edit" data-k="${d.key}">Edit</button><button class="btn" type="button" data-a="copy" data-k="${d.key}">Copy</button>${b?`<button class="btn" type="button" data-a="hide" data-k="${d.key}">${d.hidden?'Show':'Hide'}</button>`:''}${m?`<button class="btn danger" type="button" data-a="del" data-k="${d.key}">${b?'Reset':'Delete'}</button>`:''}</div></div>`;}).join(''):`<p class="note">${gearOnly&&!q?'You have not added or changed any gear yet.':'Nothing matches that search.'}</p>`;}
function gearEditor(key,from,copyOf){const f=U();const src=from?Object.assign({},TYPES[from.t],{name:from.label||TYPES[from.t].name,label:from.label,w:from.w,h:from.h,tall:tallOf(from),color:from.color||TYPES[from.t].color},isLight(from)?{beam:from.beam,dmx:from.dmx,watts:from.watts,gel:gel(from),z:from.z}:from.z!=null?{z:from.z}:{}):Object.assign({},TYPES[key||copyOf||'par']);
  const isNew=!key;if(copyOf)src.name+=' (copy)';if(isNew&&!from&&!copyOf){src.name='';src.label='';}const g=Object.assign({},src,{base:src.base||src.key});
  openModal(isNew?'New gear item':'Edit '+src.name,'<div id="gForm" class="form flat"></div>');const save=$('#mClose');save.textContent='Cancel';
  const draw=()=>{const B=BUILTIN[g.base];$('#gForm').innerHTML=`<div class="gprev">${(()=>{TYPES.__p=cleanGear('__p',g);const s=palIcon('__p');delete TYPES.__p;return s;})()}</div><div class="row2">${txt('gName','Name',g.name,'e.g. Chauvet SlimPAR')}<div class="field"><label for="gBase">Looks and works like</label><select id="gBase" ${BUILTIN[key]?'disabled':''}>${CATS.map(c=>{const l=Object.values(BUILTIN).filter(d=>d.cat===c);return l.length?`<optgroup label="${esc(c)}">${selOpts(l.map(d=>[d.key,d.name]),g.base)}</optgroup>`:'';}).join('')}</select></div></div>
    <div class="row2"><div class="field"><label for="gCat">Palette section</label><input type="text" id="gCat" list="gCats" value="${esc(g.cat)}"><datalist id="gCats">${CATS.map(c=>`<option value="${esc(c)}">`).join('')}</datalist></div>${txt('gMake','Make, model or notes',g.make||'')}</div>
    <div class="row3">${num('gW','Width ('+plot.units+')',r2(g.w*f),.05,.02)}${num('gH','Depth ('+plot.units+')',r2(g.h*f),.05,.02)}${num('gT','Height ('+plot.units+')',r2((g.tall||.5)*f),.05,.01)}</div>
    ${B.light?`<div class="row3">${num('gB','Beam angle (°)',g.beam,1,1)}${num('gD','DMX channels',g.dmx,1,0)}${num('gP','Power (W)',g.watts,10,0)}</div>`:''}
    <div class="row2"><div class="colr"><input type="color" id="gCol" value="${esc(hex(g.color,'#5b6470'))}"><label for="gCol">Symbol colour</label></div>${B.light?`<div class="colr"><input type="color" id="gGel" value="${esc(hex(g.gel,'#ffffff'))}"><label for="gGel">Light colour</label></div>`:''}</div>
    <div class="group"><button class="btn primary" type="button" id="gSave">Save to library</button></div>`;
    const on=(id,fn)=>{const el=$('#'+id);if(el)el.oninput=()=>fn(el.value);};const n=(k,k2)=>v=>{const x=parseFloat(v);if(x>=0)g[k]=k2?x:x/f;};
    on('gName',v=>{g.name=v;g.label=v;});on('gCat',v=>g.cat=v);on('gMake',v=>g.make=v);on('gW',n('w'));on('gH',n('h'));on('gT',n('tall'));on('gB',n('beam',1));on('gD',n('dmx',1));on('gP',n('watts',1));on('gCol',v=>g.color=v);on('gGel',v=>g.gel=v);
    $('#gBase').onchange=e=>{const b=BUILTIN[e.target.value],keep={name:g.name,label:g.label,make:g.make};for(const k in g)delete g[k];Object.assign(g,b,keep,{base:b.key});draw();};
    $('#gSave').onclick=()=>{if(!g.name.trim()){toast('Give the item a name first.');$('#gName').focus();return;}const k=key||'g_'+uid();const c=cleanGear(k,g);gearDb.items[k]=packGear(c);saveGear();closeModal();openGear();toast(c.name+' saved to the library.');};};
  draw();}
const GCSV=['Name','Section','Looks like','Width m','Depth m','Height m','Beam deg','DMX channels','Watts','Colour','Light colour','Make/model'];
const csvq=v=>{let s=String(v==null?'':v);if(/^[=+@\t\r]|^-.*[(|!]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};
function gearCSV(){return [GCSV,...Object.values(TYPES).filter(d=>!d.rider).map(d=>[d.name,d.cat,BUILTIN[d.base||d.key]?BUILTIN[d.base||d.key].name:'',r2(d.w),r2(d.h),r2(d.tall||0),d.light?d.beam:'',d.light?d.dmx:'',d.light?d.watts:'',d.color,d.light?d.gel:'',d.make||''])].map(r=>r.map(csvq).join(',')).join('\n');}
function parseCSV(t){t=t.replace(/^\ufeff/,'');const top=t.slice(0,2e5).replace(/"[^"]*"/g,'').split(/[\r\n]+/).filter(l=>l.trim()).slice(0,20);
  // The separator is the one that splits most rows into the same number of columns. A title or notes can hold any of them.
  const even=c=>{const m={};let best=0;for(const l of top){const n=l.split(c).length-1;if(n)best=Math.max(best,m[n]=(m[n]||0)+1);}return best;},first=c=>(top[0]||'').split(c).length;
  const sep=['\t',';',','].map(c=>[c,even(c),first(c)]).sort((a,b)=>b[1]-a[1]||b[2]-a[2])[0][0];const R=[];let r=[],c='',q=false;for(let i=0;i<t.length;i++){const ch=t[i];if(q){if(ch==='"'){if(t[i+1]==='"'){c+='"';i++;}else q=false;}else c+=ch;}else if(ch==='"')q=true;else if(ch===sep){r.push(c);c='';}else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&t[i+1]==='\n')i++;r.push(c);c='';if(r.some(x=>x.trim()))R.push(r);r=[];}else c+=ch;}r.push(c);if(r.some(x=>x.trim()))R.push(r);return R;}
function importGear(text,csv){const n={add:0,upd:0,skip:0};let list=[];
  if(csv||!/^\s*[\[{]/.test(text.replace(/^\ufeff/,''))){const R=parseCSV(text),H=(R.shift()||[]).map(h=>h.trim().toLowerCase());const at=(...k)=>H.findIndex(h=>k.some(x=>h.startsWith(x)));const I={name:at('name'),cat:at('section','category'),base:at('looks','type'),w:at('width'),h:at('depth'),tall:at('height'),beam:at('beam'),dmx:at('dmx'),watts:at('watt','power'),color:at('colour','color'),gel:at('light col'),make:at('make','model','notes')};if(I.name<0)throw Error('bad');
    for(const r of R){const g={};for(const k in I)if(I[k]>=0&&(r[I[k]]||'').trim())g[k]=r[I[k]].trim().replace(/^'(?=[=+@-])/,'');if(!g.name){n.skip++;continue;}const bn=(g.base||'').toLowerCase();const b=Object.values(BUILTIN).find(d=>d.key===bn||d.name.toLowerCase()===bn)||(!g.base&&Object.values(BUILTIN).find(d=>d.name.toLowerCase()===g.name.toLowerCase()));if(!b){n.skip++;continue;}g.base=b.key;for(const k of ['w','h','tall'])if(g[k])g[k]=/[a-z'"]/i.test(g[k])?parseLen(g[k],b[k]):parseFloat(g[k].replace(',','.'));list.push([null,g]);}}
  else{const j=JSON.parse(text.replace(/^\ufeff/,''));const it=j.items&&!Array.isArray(j.items)&&j.kind==='gear'?j.items:j.gear||null;if(!it)throw Error('bad');list=Object.entries(it);}
  if(!list.length&&!n.skip)throw Error('empty');
  for(const [k0,g] of list){const nm=String(g.name||'').toLowerCase();const same=k0&&(gearDb.items[k0]||BUILTIN[k0])?k0:(Object.values(TYPES).find(d=>d.name.toLowerCase()===nm&&!d.fromPlot&&!d.rider)||{}).key;const k=same||(k0&&/^[\w-]{1,60}$/.test(k0)?k0:'g_'+uid());if(BUILTIN[k])g.base=k;const c=cleanGear(k,g);if(!c){n.skip++;continue;}
    if(BUILTIN[k]){const B=BUILTIN[k],p=packGear(c),b=packGear(Object.assign({},B,{base:k,make:''}));if(JSON.stringify(p)===JSON.stringify(b)||['name','cat','w','h','tall','color','beam','dmx','watts','gel','make'].every(z=>String(p[z]??'')===String(typeof b[z]==='number'?r2(b[z]):b[z]??'')||p[z]===b[z])&&!g.hidden)continue;}
    if(same)n.upd++;else n.add++;gearDb.items[k]=packGear(c);}
  return n;}
$('#gearBtn').onclick=openGear;
/* plots from elsewhere: keep only values the drawing code can trust */
function safeItem(i){for(const k of ['x','y','rot'])i[k]=fin(i[k],0);i.w=fin(i.w,1,.01,500);i.h=fin(i.h,1,.01,500);for(const k of ['z','lift','tall','az','int','beam','uni','dmx','watts','gap'])if(i[k]!=null&&i[k]!=='')i[k]=fin(i[k],0,0,1e5);for(const k of ['ax','ay'])if(i[k]!=null)i[k]=fin(i[k],null);if(i.addr)i.addr=Math.round(fin(i.addr,0,0,512))||'';if(i.count!=null)i.count=Math.round(fin(i.count,3,1,40));if(!/^[\w-]{1,40}$/.test(i.id||''))i.id=uid();i.color=hex(i.color);if(i.gel!=null)i.gel=hex(i.gel,'#fff1d6');for(const k of ['label','ch','mix','notes','unit','stand','elev'])if(i[k]!=null)i[k]=String(i[k]);if(i.model!=null)i.model=String(i.model).slice(0,120);return i;}
function safeRider(r){if(!r||typeof r!=='object'||Array.isArray(r))return null;const list=(a,ks)=>Array.isArray(a)?a.filter(x=>x&&typeof x==='object').slice(0,200).map(x=>Object.fromEntries(ks.map(k=>[k,str(x[k])]))):undefined;
  const o=Object.assign({},r,{contacts:list(r.contacts,['role','name','phone','email']),sched:list(r.sched,['time','what']),off:obj(r.off),text:Object.fromEntries(Object.entries(obj(r.text)).map(([k,v])=>[k,str(v)]))});if(o.views!=null)o.views=obj(o.views);if(!own(PAPERS,o.paper))o.paper='letter';return o;}
function safePlot(p){const B=blankPlot(p.venue);for(const k of ['name','event','date','notes'])p[k]=str(p[k]);for(const [o,d,ks] of [[p.stage,B.stage,['height','shape']],[p.env,B.env,['audienceLabel','light','wind','sun']],[p.look,B.look,['deckTex','audTex']]])for(const k of ks)o[k]=str(o[k],d[k]);if(p.stage.stepX!=='')p.stage.stepX=fin(p.stage.stepX,'');p.rider=safeRider(p.rider);
  for(const k of ['deck','step','wall','aud','ground','back'])p.look[k]=hex(p.look[k]);for(const [o,ks] of [[p.stage,['w','d','thrustW','thrustD','steps','stepD','stepW']],[p.env,['surround','behind','audience','ceil','rake']],[p.grid,['size','snap']],[p.view,['labelSize','haze','house']]])for(const k of ks)o[k]=fin(o[k],0,0,2000);p.stage.steps=Math.min(12,Math.round(p.stage.steps));if(!(p.stage.w>=.5))p.stage.w=8;if(!(p.stage.d>=.5))p.stage.d=5;if(!(p.view.labelSize>=.04))p.view.labelSize=.18;for(const o of [p.stage,p.env])o.pts=Array.isArray(o.pts)&&o.pts.length>2?o.pts.slice(0,200).map(q=>({x:fin(q.x,0),y:fin(q.y,0)})):null;if(p.units!=='ft')p.units='m';if(p.cam.x!=null){p.cam.x=fin(p.cam.x,0);p.cam.y=fin(p.cam.y,0);}p.cam.eye=p.cam.eye==null?null:fin(p.cam.eye,null,.2,30);return p;}

/* ---------- Tech rider: filled in from the plot, with the user's own details on top ---------- */
const SECT=[['contacts','Contacts'],['sched','Schedule'],['stage','Stage and venue','Access, load-in, floor loading, anything the venue must provide.'],['plot','Stage plot'],['inputs','Input list','Mic substitutions, who supplies mics and stands.'],['monitors','Monitors','In-ear system, who mixes monitors.'],['pa','PA and front of house','Console, coverage, playback, recording feeds.'],['backline','Backline','Who supplies what, preferred makes, keyboard stands, drum rug.'],['lighting','Lighting','Desk, followspots, haze allowed or not, looks or cues.'],['video','Video and set','Screen inputs, aspect ratio, who runs slides.'],['power','Power','Supply needed on stage, at front of house and for lighting.'],['crew','Crew and access','Hands for load-in, technicians, parking, passes.'],['hosp','Hospitality','Meals, water, dressing rooms.'],['other','Other requirements','Security, merchandise, insurance, permits.']];
const PAPERS={letter:['Letter',612,792],a4:['A4',595.28,841.89],legal:['Legal',612,1008],tabloid:['Tabloid (11 × 17)',792,1224],a3:['A3',841.89,1190.55]};
function rider(){if(!plot.rider)plot.rider={};const r=plot.rider;if(typeof r.act!=='string')r.act='';if(typeof r.version!=='string')r.version='';if(!Array.isArray(r.contacts))r.contacts=['Production manager','Sound engineer','Lighting','Venue contact'].map(role=>({role,name:'',phone:'',email:''}));if(!Array.isArray(r.sched))r.sched=['Load-in','Line check','Soundcheck','Doors','Show','Load-out'].map(what=>({time:'',what}));r.text=r.text||{};r.off=r.off||{};if(r.logo==null)r.logo=true;r.views=r.views||{plan:true,front:true,seat:true,orbit:false};if(!PAPERS[r.paper])r.paper='letter';return r;}
const GN=[['#fff1d6','Warm white'],['#ffffff','White'],['#ffdca0','Amber white'],['#ffb84d','Amber'],['#d4a800','Gold'],['#ff7a1a','Orange'],['#e3242b','Red'],['#ff4fa3','Pink'],['#c03bff','Magenta'],['#8a3ffc','Purple'],['#2f6bff','Blue'],['#21b8ff','Sky blue'],['#19d3c5','Teal'],['#1fae5a','Green'],['#3f7300','MSP green'],['#ffe2b0','Warm white'],['#ffff00','Yellow'],['#00ff00','Green'],['#0000ff','Blue'],['#ff0000','Red'],['#00ffff','Cyan'],['#ff00ff','Magenta']];
const isHex=c=>/^#[0-9a-f]{6}$/i.test(c),rgb3=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function colName(c){if(!isHex(c))return c;const a=rgb3(c);let b='',m=1e9;for(const [h,n] of GN){const q=rgb3(h),d=(a[0]-q[0])**2+(a[1]-q[1])**2+(a[2]-q[2])**2;if(d<m){m=d;b=n;}}return b;}
const tally=fn=>{const m=new Map();for(const i of plot.items){const d=TYPES[i.t];if(!fn(d,i))continue;const n=d.name+(d.make?' ('+d.make+')':'');m.set(n,(m.get(n)||0)+1);}return [...m].map(([n,c])=>[c,n]);};
function riderDoc(){calcHeights();const r=rider(),p=plot,s=p.stage,e=p.env,b=SB(),out=[];const o=p.venue==='outdoor';
  const sec={
    contacts:()=>{const c=r.contacts.filter(x=>x.name||x.phone||x.email);return c.length?[{t:'table',head:['Role','Name','Phone','Email'],w:[3,3,2.5,3.5],rows:c.map(x=>[x.role,x.name,x.phone,x.email])}]:[];},
    sched:()=>{const c=r.sched.filter(x=>x.time);return c.length?[{t:'table',head:['Time','What'],w:[2,8],rows:c.map(x=>[x.time,x.what])}]:[];},
    stage:()=>[{t:'kv',rows:[['Stage',`${fmtLen(b.w)} wide × ${fmtLen(b.h)} deep${s.pts&&s.shape!=='rect'?', '+((SHAPES.find(x=>x[0]===s.shape)||['','custom shape'])[1]).replace(/ \(.*/,'').toLowerCase():''}`],['Deck height',fmtLen(stageH())+(s.height?'':' (estimated)')],s.steps?['Steps',`${s.steps} down${s.stepWrap?', all round':''}`]:null,['Venue',o?'Outdoor':'Indoor'],[o?'Roof height':'Ceiling height',fmtLen(ceilH())],o?['Cover',e.canopy?'Canopy or roof over the stage':'None shown on the plot']:null,...tally(d=>d.cat==='Staging'||d.shape==='deck').map(x=>[x[1],String(x[0])])].filter(Boolean)}],
    plot:()=>Object.entries({plan:'Seen from above. The audience is at the bottom.',front:'Seen from the audience, to scale.',seat:'3D view from the audience.',orbit:'3D overview.'}).filter(([k])=>r.views[k]).map(([k,c])=>({t:'img',view:k,cap:c})),
    inputs:()=>{const L=inputRows();return L.length?[{t:'table',head:['Ch','Source','Mic / DI','Stand','48V','Notes'],w:[1,3,2.6,2,.9,3],rows:L.map(i=>[i.ch||'',i.label,typeName(TYPES[i.t]),i.stand||'',i.p48?'Yes':'',i.notes||''])}]:[];},
    monitors:()=>{const L=monRows();return L.length?[{t:'table',head:['Mix','Monitor','Type','Notes'],w:[1.2,4,3,4],rows:L.map(i=>[i.mix||'',i.label,typeName(TYPES[i.t]),i.notes||''])}]:[];},
    pa:()=>qty(d=>d.cat==='PA'||d.shape==='foh'),backline:()=>qty(d=>['Band','Drum pieces'].includes(d.cat)&&d.shape!=='person'),
    lighting:()=>{const L=lxRows(),x=qty(d=>d.cat==='Lighting'||d.light||d.rig);if(L.length)x.push({t:'table',head:['Unit','Fixture','Type','Height','Colour','DMX','W'],w:[1,3,2.6,1.6,1.7,1.6,1.2],rows:L.map(i=>[i.unit||'',i.label,TYPES[i.t].name,i.mount==='Floor'?'Floor':fmtLen(+i.z||0),gel(i),i.addr?(i.uni||1)+'.'+i.addr:'',i.watts||''])});return x;},
    video:()=>qty(d=>['ledwall','screen','projector','tv','camera','drape','banner'].includes(d.shape)),
    power:()=>{const x=qty(d=>['power','distro','gen','strip'].includes(d.shape)),w=lights().reduce((a,i)=>a+(+i.watts||0),0);if(w)x.push({t:'p',text:`Lighting load from the plot: about ${(w/1000).toFixed(1)} kW.`});return x;},
    crew:()=>[],hosp:()=>[],other:()=>[]};
  function qty(fn){const L=tally(fn);return L.length?[{t:'table',head:['Qty','Item'],w:[1,9],rows:L.map(x=>[String(x[0]),x[1]])}]:[];}
  for(const [k,name] of SECT){if(r.off[k])continue;const B=sec[k]();const t=(r.text[k]||'').trim();if(t)B.unshift({t:'p',text:t});if(B.length)out.push({k,name,blocks:B});}
  return out;}
const riderHead=()=>{const r=rider();return {title:r.act||plot.name||'Tech rider',sub:['Technical rider',plot.event&&plot.event!==r.act?plot.event:'',plot.date,r.version].filter(Boolean).join('  ·  ')};};
function riderForm(body){const r=rider();
  const rows=(key,cols)=>`<div class="rrows" data-list="${key}">${r[key].map((x,i)=>`<div class="rrow ${key}">${cols.map(([k,l])=>`<input type="text" data-i="${i}" data-k="${k}" value="${esc(x[k])}" placeholder="${l}" aria-label="${l}">`).join('')}<button type="button" class="lnk" data-rm="${i}" aria-label="Remove row">✕</button></div>`).join('')}<button type="button" class="lnk" data-ad="1">+ Add row</button></div>`;
  let h=`<div class="form"><p class="note">Lists, counts and drawings come straight from the plot and update with it. Add your own words below; empty parts are left out of the rider.</p>${txt('rAct','Artist, band or production',r.act,plot.name)}<div class="row2">${txt('rVer','Version',r.version,'e.g. v2, March')}<div class="field"><label for="rPaper">Paper</label><select id="rPaper">${selOpts(Object.entries(PAPERS).map(([k,v])=>[k,v[0]]),r.paper)}</select></div></div>${chk('rLogo','Show the MSP logo',r.logo)}`;
  for(const [k,name,ph] of SECT){h+=`<div class="rsec"><label class="check"><input type="checkbox" data-on="${k}" ${r.off[k]?'':'checked'}> <b>${name}</b></label>`;if(!r.off[k]){if(k==='contacts')h+=rows('contacts',[['role','Role'],['name','Name'],['phone','Phone'],['email','Email']]);else if(k==='sched')h+=rows('sched',[['time','Time'],['what','What']]);else if(k==='plot')h+=[['plan','Top (2D)'],['front','Audience (2D)'],['seat','Audience (3D)'],['orbit','3D overview']].map(([a,l])=>`<label class="check"><input type="checkbox" data-view="${a}" ${r.views[a]?'checked':''}> ${l}</label>`).join('');else h+=`<textarea data-txt="${k}" placeholder="${esc(ph||'')}" aria-label="${name} notes">${esc(r.text[k]||'')}</textarea>`;}h+='</div>';}
  body.innerHTML=h+'</div>';const again=()=>{commit();renderRider();};
  $('#rAct').oninput=e=>{r.act=e.target.value;soonRider();};$('#rVer').oninput=e=>{r.version=e.target.value;soonRider();};$('#rAct').onchange=$('#rVer').onchange=()=>commit();$('#rPaper').onchange=e=>{r.paper=e.target.value;again();};$('#rLogo').onchange=e=>{r.logo=e.target.checked;again();};
  body.querySelectorAll('[data-on]').forEach(x=>x.onchange=()=>{r.off[x.dataset.on]=!x.checked;again();riderForm(body);});body.querySelectorAll('[data-view]').forEach(x=>x.onchange=()=>{r.views[x.dataset.view]=x.checked;again();});
  body.querySelectorAll('[data-txt]').forEach(x=>{x.oninput=()=>{r.text[x.dataset.txt]=x.value;soonRider();};x.onchange=()=>commit();});
  body.querySelectorAll('[data-list]').forEach(L=>{const a=r[L.dataset.list];L.oninput=e=>{const t=e.target;if(t.dataset.k){a[+t.dataset.i][t.dataset.k]=t.value;soonRider();}};L.onchange=()=>commit();L.onclick=e=>{const b=e.target;if(b.dataset.rm!=null){a.splice(+b.dataset.rm,1);again();riderForm(body);}else if(b.dataset.ad){a.push(L.dataset.list==='sched'?{time:'',what:''}:{role:'',name:'',phone:'',email:''});commit();riderForm(body);}};});}
let riderT=0;const soonRider=()=>{clearTimeout(riderT);riderT=setTimeout(renderRider,250);};
function riderHTML(imgs){const r=rider(),h=riderHead();let s=`<header>${r.logo?`<img class="rlogo" src="${$('#logoFull').src}" alt="Mastersym Productions">`:''}<div><h1>${esc(h.title)}</h1><p>${esc(h.sub)}</p></div></header><i class="strip"></i>`;
  for(const S of riderDoc()){s+=`<section><h2>${esc(S.name)}</h2>`;for(const B of S.blocks){if(B.t==='p')s+=`<p>${esc(B.text).replace(/\n/g,'<br>')}</p>`;else if(B.t==='kv')s+=`<table class="kv">${B.rows.map(x=>`<tr><th>${esc(x[0])}</th><td>${esc(x[1])}</td></tr>`).join('')}</table>`;else if(B.t==='table')s+=`<table><thead><tr>${B.head.map(x=>`<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${B.rows.map(q=>`<tr>${q.map(c=>`<td>${/^#[0-9a-f]{6}$/i.test(c)?`<i class="chip" style="background:${c}"></i>`:''}${esc(colName(c))}</td>`).join('')}</tr>`).join('')}</tbody></table>`;else if(B.t==='img'&&imgs[B.view])s+=`<figure><img src="${imgs[B.view]}" alt="${esc(B.cap)}"><figcaption>${esc(B.cap)}</figcaption></figure>`;}s+='</section>';}return s;}
async function viewCanvas(v,w){if(v==='photo')return photoCanvas(w);if(v==='plan'||v==='front')return composeCanvas(v,false,w||2000);if(!ensure3d())return null;calcHeights();V3.update(API3,null);const W=w||1800,c=V3.snap(v,W,Math.round(W*9/16));V3.select(selId);return c;}
async function riderImgs(w){const r=rider(),o={};if(!r.off.plot)for(const k of ['plan','front','seat','orbit'])if(r.views[k]){const c=await viewCanvas(k,w);if(c)o[k]=c;}return o;}
let riderSeq=0;async function renderRider(){if(mode!=='rider')return;const n=++riderSeq;const el=$('#rider');if(!el.innerHTML)el.innerHTML='<div class="paper"><p>Building the rider…</p></div>';const c=await riderImgs(1200);if(n!==riderSeq)return;const im={};for(const k in c)im[k]=c[k].toDataURL('image/jpeg',.85);el.innerHTML=`<div class="paper">${riderHTML(im)}</div>`;}
function riderText(){const h=riderHead();let t=h.title+'\n'+h.sub+'\n';for(const S of riderDoc()){t+='\n'+S.name.toUpperCase()+'\n';for(const B of S.blocks){if(B.t==='p')t+=B.text+'\n';else if(B.t==='kv')t+=B.rows.map(x=>x[0]+': '+x[1]).join('\n')+'\n';else if(B.t==='table')t+=B.head.join('\t')+'\n'+B.rows.map(r=>r.map(colName).join('\t')).join('\n')+'\n';else if(B.t==='img')t+='['+B.cap+']\n';}}return t;}
/* PDF */
const pdfSafe=s=>String(s==null?'':s).replace(/[▲△]/g,'').replace(/[→]/g,'->').replace(/[−]/g,'-').replace(/ /g,' ').normalize('NFC').replace(/[^\x00-\xff\u2013\u2014\u2018\u2019\u201c\u201d\u2022\u2026\u20ac]/g,c=>{const d=c.normalize('NFD').replace(/[\u0300-\u036f]/g,'');return /^[\x00-\xff]*$/.test(d)?d:'?';});
function strip(doc,x,y,w,h){const st=[[212,168,0],[125,143,0],[46,80,0]],n=60;for(let i=0;i<n;i++){const t=i/(n-1),k=t<.55?0:1,u=k?(t-.55)/.45:t/.55,a=st[k],b=st[k+1];doc.setFillColor(...a.map((v,j)=>Math.round(v+(b[j]-v)*u)));doc.rect(x+w*i/n,y,w/n+.4,h,'F');}}
async function riderPDF(){const {jsPDF}=window.jspdf,r=rider(),[,pw,ph]=PAPERS[r.paper],doc=new jsPDF({unit:'pt',format:[pw,ph]}),m=42,W=pw-2*m;let y=m;const H=riderHead();const imgs=await riderImgs(2000);
  const need=h=>{if(y+h>ph-m-14){doc.addPage([pw,ph]);strip(doc,0,0,pw,5);y=m;}};strip(doc,0,0,pw,5);
  let tx=m;if(r.logo){const L=$('#logoFull'),lw=130,lh=lw*L.naturalHeight/L.naturalWidth;doc.addImage(L.src,'PNG',m,y,lw,lh);tx=m+lw+18;}
  doc.setFont('helvetica','bold');doc.setFontSize(22);doc.setTextColor(21,21,16);const tl=doc.splitTextToSize(pdfSafe(H.title),pw-m-tx);doc.text(tl,tx,y+28);doc.setFont('helvetica','normal');doc.setFontSize(10.5);doc.setTextColor(93,93,82);doc.text(doc.splitTextToSize(pdfSafe(H.sub),pw-m-tx),tx,y+28+tl.length*24-6);y+=Math.max(r.logo?92:0,40+tl.length*24);
  const table=(head,rows,w)=>{const sum=w.reduce((a,b)=>a+b),cw=w.map(v=>v/sum*W),fs=9,lh=11.5;const line=(cells,bold)=>{doc.setFont('helvetica',bold?'bold':'normal');doc.setFontSize(bold?8:fs);const L=cells.map((c,i)=>doc.splitTextToSize(pdfSafe(colName(c)),cw[i]-8-(/^#[0-9a-f]{6}$/i.test(c)?12:0))),h=Math.max(...L.map(l=>l.length))*lh+5;return {L,h};};
    const hd=()=>{const q=line(head,true);doc.setFillColor(244,244,238);doc.rect(m,y,W,q.h,'F');doc.setTextColor(63,111,0);let x=m;q.L.forEach((l,i)=>{doc.text(l,x+4,y+10);x+=cw[i];});y+=q.h;};
    need(46);hd();for(const row of rows){const q=line(row);if(y+q.h>ph-m-14){doc.addPage([pw,ph]);strip(doc,0,0,pw,5);y=m;hd();line(row);}doc.setFont('helvetica','normal');doc.setFontSize(fs);doc.setTextColor(21,21,16);let x=m;q.L.forEach((l,i)=>{let dx=0;if(/^#[0-9a-f]{6}$/i.test(row[i])){doc.setFillColor(row[i]);doc.setDrawColor(120);doc.setLineWidth(.4);doc.rect(x+4,y+3.5,8,8,'FD');dx=12;}doc.text(l,x+4+dx,y+11);x+=cw[i];});y+=q.h;doc.setDrawColor(220,220,208);doc.setLineWidth(.5);doc.line(m,y,m+W,y);}y+=8;};
  for(const S of riderDoc()){{const i0=S.blocks.find(b=>b.t==='img'),c0=i0&&imgs[i0.view];need(c0?Math.min(ph*.62,W*c0.height/c0.width)+58:60);}y+=8;doc.setFont('helvetica','bold');doc.setFontSize(13);doc.setTextColor(46,80,0);doc.text(pdfSafe(S.name),m,y+11);y+=17;strip(doc,m,y,W,1.6);y+=8;
    for(const B of S.blocks){if(B.t==='p'){doc.setFont('helvetica','normal');doc.setFontSize(10);for(const l of doc.splitTextToSize(pdfSafe(B.text),W)){need(14);doc.setFont('helvetica','normal');doc.setFontSize(10);doc.setTextColor(21,21,16);doc.text(l,m,y+10);y+=13.5;}y+=5;}
      else if(B.t==='kv')table(['Item','Detail'],B.rows.map(x=>x.map(String)),[3,7]);else if(B.t==='table')table(B.head,B.rows.map(x=>x.map(c=>String(c==null?'':c))),B.w);
      else if(B.t==='img'&&imgs[B.view]){const c=imgs[B.view];let w=W,h=w*c.height/c.width;const mx=Math.min(ph-2*m-60,ph*.62);if(h>mx){w*=mx/h;h=mx;}need(h+22);doc.addImage(c.toDataURL('image/jpeg',.88),'JPEG',m+(W-w)/2,y,w,h);y+=h+11;doc.setFont('helvetica','normal');doc.setFontSize(8.5);doc.setTextColor(93,93,82);doc.text(pdfSafe(B.cap),m,y);y+=11;}}}
  const n=doc.getNumberOfPages();for(let i=1;i<=n;i++){doc.setPage(i);doc.setFont('helvetica','normal');doc.setFontSize(8);doc.setTextColor(93,93,82);doc.text(pdfSafe(H.title+'  ·  Technical rider'),m,ph-22);doc.text(`${i} / ${n}`,pw-m,ph-22,{align:'right'});}
  doc.setProperties({title:H.title+' technical rider'});return doc;}
/* Word */
async function riderDOCX(form){const r=rider(),H=form||riderHead(),[,pw,ph]=PAPERS[r.paper],files={},enc=new TextEncoder(),media=[];const x=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'');const imgs=form?{}:await riderImgs(1800);
  const b64=u=>{const b=atob(u.split(',')[1]),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a;};
  const pic=(u,ext,w,h)=>{const i=media.length+1;media.push(ext);files[`word/media/i${i}.${ext}`]=b64(u);const cx=Math.round(w*12700),cy=Math.round(h*12700);return `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${i}" name="Picture ${i}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${i}" name="Picture ${i}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rId${i+10}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;};
  const P=(t,st,extra)=>`<w:p><w:pPr>${st?`<w:pStyle w:val="${st}"/>`:''}${extra||''}</w:pPr>${String(t).split('\n').map((l,i)=>`<w:r>${i?'<w:br/>':''}<w:t xml:space="preserve">${x(l)}</w:t></w:r>`).join('')}</w:p>`;const W=pw-84;
  const T=(head,rows,w)=>{const s=w.reduce((a,b)=>a+b),cw=w.map(v=>Math.round(v/s*W*20));const cell=(t,i,h)=>`<w:tc><w:tcPr><w:tcW w:w="${cw[i]}" w:type="dxa"/>${h?'<w:shd w:val="clear" w:color="auto" w:fill="F4F4EE"/>':''}</w:tcPr><w:p><w:pPr><w:spacing w:before="30" w:after="30"/></w:pPr><w:r><w:rPr>${h?'<w:b/><w:color w:val="3F6F00"/>':''}<w:sz w:val="18"/></w:rPr><w:t xml:space="preserve">${x(colName(t))}</w:t></w:r></w:p></w:tc>`;const B=['top','left','bottom','right','insideH','insideV'].map(k=>`<w:${k} w:val="single" w:sz="4" w:space="0" w:color="DCDCD0"/>`).join('');
    return `<w:tbl><w:tblPr><w:tblW w:w="${cw.reduce((a,b)=>a+b)}" w:type="dxa"/><w:tblBorders>${B}</w:tblBorders><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid>${cw.map(v=>`<w:gridCol w:w="${v}"/>`).join('')}</w:tblGrid><w:tr><w:trPr><w:cantSplit/><w:tblHeader/></w:trPr>${head.map((t,i)=>cell(t,i,true)).join('')}</w:tr>${rows.map(q=>`<w:tr><w:trPr><w:cantSplit/></w:trPr>${q.map((t,i)=>cell(t,i)).join('')}</w:tr>`).join('')}</w:tbl>${P('')}`;};
  let d='';if(r.logo){const L=$('#logoFull');d+=`<w:p>${pic(L.src,'png',150,150*L.naturalHeight/L.naturalWidth)}</w:p>`;}d+=P(H.title,'Title')+P(H.sub,'Subtitle');
  for(const S of form?form.doc:riderDoc()){d+=P(S.name,'Heading1');for(const B of S.blocks){if(B.t==='p')d+=P(B.text);else if(B.t==='kv')d+=T(['Item','Detail'],B.rows,[3,7]);else if(B.t==='table')d+=T(B.head,B.rows,B.w);else if(B.t==='img'&&imgs[B.view]){const c=imgs[B.view];let w=W,h=w*c.height/c.width;const mx=ph*.62;if(h>mx){w*=mx/h;h=mx;}d+=`<w:p><w:pPr><w:keepNext/></w:pPr>${pic(c.toDataURL('image/jpeg',.88),'jpeg',w,h)}</w:p>`+P(B.cap,'Caption');}}}
  const X='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',st=(id,name,sz,col,o)=>`<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${name}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr>${o||''}</w:pPr><w:rPr>${id==='Subtitle'||id==='Caption'?'':'<w:b/>'}<w:color w:val="${col}"/><w:sz w:val="${sz}"/></w:rPr></w:style>`;
  files['[Content_Types].xml']=enc.encode(`${X}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="jpeg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>`);
  files['_rels/.rels']=enc.encode(`${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`);
  files['word/_rels/document.xml.rels']=enc.encode(`${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>${media.map((e,i)=>`<Relationship Id="rId${i+11}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/i${i+1}.${e}"/>`).join('')}</Relationships>`);
  files['word/styles.xml']=enc.encode(`${X}<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/><w:sz w:val="21"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="100"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>${st('Title','Title',48,'151510','<w:spacing w:before="120" w:after="40"/>')}${st('Subtitle','Subtitle',21,'5D5D52','<w:pBdr><w:bottom w:val="single" w:sz="18" w:space="6" w:color="7D8F00"/></w:pBdr>')}${st('Heading1','heading 1',28,'2E5000','<w:keepNext/><w:spacing w:before="280" w:after="100"/><w:outlineLvl w:val="0"/>')}${st('Caption','caption',17,'5D5D52')}</w:styles>`);
  files['word/document.xml']=enc.encode(`${X}<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><w:body>${d}<w:sectPr><w:pgSz w:w="${Math.round(pw*20)}" w:h="${Math.round(ph*20)}"/><w:pgMar w:top="840" w:right="840" w:bottom="840" w:left="840" w:header="400" w:footer="400" w:gutter="0"/></w:sectPr></w:body></w:document>`);
  return new Blob([window.StageView3D.zip(files)],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});}
async function copyText(t,msg){try{await navigator.clipboard.writeText(t);toast(msg);}catch(e){openModal('Copy the text',`<p class="note">Your browser blocked copying. Select the text below and copy it.</p><textarea id="copyArea" class="copyarea">${esc(t)}</textarea>`);const a=$('#copyArea');a.focus();a.select();}}
async function riderOut(k){if(k==='palette')return openRiderPalette();try{if(k!=='copy'&&k!=='print')toast('Preparing the rider…');const f=fileBase()+'-tech-rider';if(k==='pdf')await offer(f+'.pdf',(await riderPDF()).output('arraybuffer'));else if(k==='docx')await offer(f+'.docx',await riderDOCX());else if(k==='txt')await offer(f+'.txt',riderText());else if(k==='copy')await copyText(riderText(),'Rider text copied.');
    else if(k==='print'){const c=await riderImgs(2000),im={};for(const i in c)im[i]=c[i].toDataURL('image/jpeg',.9);$('#printRoot').innerHTML=`<div class="paper">${riderHTML(im)}</div>`;await Promise.all([...$('#printRoot').querySelectorAll('img')].map(i=>i.decode().catch(()=>0)));window.print();}}catch(e){console.error(e);toast('Could not build the rider.');}}

/* ---------- Export ---------- */
const xo={paper:'letter',px:2400,lists:true};
$('#exportBtn').onclick=()=>{const b=(a,l)=>`<button class="btn" type="button" data-x="${a}">${l}</button>`,row=(n,s,bs)=>`<div class="xrow"><div><b>${n}</b><span>${s}</span></div><div class="group">${bs}</div></div>`;
  openModal('Import/Export',`<div class="row3"><div class="field"><label for="xPaper">Paper for PDFs</label><select id="xPaper">${selOpts(Object.entries(PAPERS).map(([k,v])=>[k,v[0]]),xo.paper=rider().paper)}</select></div><div class="field"><label for="xPx">Image size</label><select id="xPx">${selOpts([[1600,'Small (1600 px)'],[2400,'Medium (2400 px)'],[4800,'Large (4800 px)']],xo.px)}</select></div><label class="check xl"><input type="checkbox" id="xList" ${xo.lists?'checked':''}> Lists beside the top view</label></div>
  <h4>Everything</h4>${row('Full pack','All four views, then the input, monitor and lighting lists',b('pack','PDF'))}${row('Tech rider','Filled in from the plot',b('r-pdf','PDF')+b('r-docx','Word')+b('r-txt','Text')+b('r-print','Print'))}
  <h4>Views</h4>${[['plan','Top (2D)','Seen from above'],['front','Audience (2D)','Front elevation, to scale'],['seat','Audience (3D)','From the seat you picked'],['orbit','3D model','Overview']].map(([k,n,s])=>row(n,s,b(k+'-png','PNG')+b(k+'-jpg','JPG')+b(k+'-pdf','PDF')+(k==='plan'||k==='front'?b(k+'-svg','SVG'):k==='orbit'?b('glb','3D file (GLB)'):''))).join('')}
  ${plot.photo&&phSrc()?row('On your photo','Lights drawn on the photo of the real stage',b('photo-png','PNG')+b('photo-jpg','JPG')+b('photo-pdf','PDF')):''}
  <h4>MSP StageQ</h4>${row('Whole stage for StageQ','Gear, risers, video, room, lights, trusses and DMX addresses in one file',b('sq-out','StageQ file…')+b('sq-in','Bring in lights…'))}
  <h4>Lists</h4>${row('Inputs and monitors','',b('csv','CSV')+b('copy','Copy'))}${row('Lighting and DMX','',b('lxcsv','CSV'))}${row('Gear count','Everything on the plot, counted',b('count','CSV'))}
  <h4>Files</h4>${row('Plot file','To reopen or send to someone',b('json','JSON')+b('import','Open a plot file…'))}`);$('.modal').classList.add('wide');
  $('#xPaper').onchange=e=>{xo.paper=rider().paper=e.target.value;commit();if(mode==='rider')renderInspector();};$('#xPx').onchange=e=>xo.px=+e.target.value;$('#xList').onchange=e=>xo.lists=e.target.checked;
  $('#mBody').addEventListener('click',e=>{const t=e.target.closest('[data-x]');if(t)doExport(t.dataset.x,t);});};
async function doExport(k,btn){const f=fileBase();if(btn)btn.disabled=true;
  try{if(k==='sq-out')return await sqSend();if(k==='sq-in')return sqOpen();if(k.startsWith('r-'))return await riderOut(k.slice(2));if(k==='csv')return exportCSV();if(k==='json')return exportJSON();if(k==='import'){$('#importFile').click();return;}if(k==='copy')return copyText(listText(),'Lists copied. Paste them into a message or sheet.');
    if(k==='lxcsv')return offer(f+'-lighting.csv','\ufeff'+[LXH,...lxRows().map(lxCells)].map(r=>r.map(csvq).join(',')).join('\n'));
    if(k==='count')return offer(f+'-gear.csv','\ufeff'+[['Qty','Item','Section'],...CATS.flatMap(c=>tally(d=>d.cat===c).map(x=>[...x,c]))].map(r=>r.map(csvq).join(',')).join('\n'));
    toast('Preparing…');await new Promise(r=>setTimeout(r,30));
    if(k==='glb'){if(!ensure3d())throw 0;calcHeights();V3.update(API3,null);const g=await V3.glb();V3.select(selId);return offer(f+'.glb',g);}
    if(k==='pack')return await exportPack();
    const [v,fmt]=k.split('-');if(fmt==='svg')return offer(f+(v==='front'?'-audience':'')+'.svg',new Blob(['<?xml version="1.0" encoding="UTF-8"?>\n'+exportSVGString(xo.px,v).s],{type:'image/svg+xml'}));
    const pdf=fmt==='pdf',c=v==='plan'?await composeCanvas('plan',xo.lists,xo.px,pdf,pdf?besideZoom(xo.px):1):await viewCanvas(v,xo.px);if(!c)throw 0;const nm=f+(v==='plan'?'':v==='front'?'-audience':v==='seat'?'-audience-3d':v==='photo'?'-photo':'-3d');
    if(pdf){const d=pdfOf();page(d,c,true);if(c.left)await listPages(d,listSections(true));return offer(nm+'.pdf',d.output('arraybuffer'));}
    const blob=await new Promise(r=>c.toBlob(r,fmt==='png'?'image/png':'image/jpeg',.93));if(!blob)throw Error('The picture is too big for this device');const out=await offer(nm+'.'+fmt,blob);
    if(c.left)banner('The lists are too long to fit in one picture, so they were left out. The <b>Full pack</b> PDF has them all.',[{label:'Close'}]);return out;}
  catch(e){console.error(e);toast('Could not build that export.');}finally{if(btn&&btn.isConnected)btn.disabled=false;renderSheet();}}
const pdfOf=()=>{const {jsPDF}=window.jspdf;return new jsPDF({unit:'pt',format:[10,10]});};
const MARGIN=26,CAP=22;
function newPage(doc,land,first,cap){const [,a,b]=PAPERS[xo.paper],pw=land?b:a,ph=land?a:b;doc.addPage([pw,ph],land?'landscape':'portrait');if(first)doc.deletePage(1);strip(doc,0,0,pw,5);if(cap){doc.setFont('helvetica','bold');doc.setFontSize(12);doc.setTextColor(46,80,0);doc.text(pdfSafe(cap),MARGIN,MARGIN+8);}return [pw,ph];}
// Adds the picture and lets go of its memory.
function page(doc,c,first,cap){const [pw,ph]=newPage(doc,c.width>=c.height,first,cap),m=MARGIN,t=cap?CAP:0,k=Math.min((pw-2*m)/c.width,(ph-2*m-t)/c.height);doc.addImage(c.toDataURL('image/jpeg',.92),'JPEG',(pw-c.width*k)/2,m+t+(ph-2*m-t-c.height*k)/2,c.width*k,c.height*k);c.width=c.height=0;}
// How much larger to draw the lists beside the top view so that they print at 6 pt or more.
function besideZoom(px){const pw=PAPERS[xo.paper][2]-2*MARGIN;return Math.max(1,6*px/(LIST_PX.font*pw-6*1180));}
// The lists on pages of their own, always at the same readable size, with as many pages as they need.
async function listPages(doc,secs){if(!secs.length)return;try{await document.fonts.ready;}catch(e){}const [,a,b]=PAPERS[xo.paper],W=b-2*MARGIN,H=a-2*MARGIN-CAP,Q=2.6,c=document.createElement('canvas'),x=c.getContext('2d'),n=plot.name||'Stage plot';
  const cols=flowLists(measureLists(secs,W,LIST_PT),H,LIST_PT).cols;for(let i=0;i<cols.length;i++){c.width=Math.round(W*Q);c.height=Math.round(H*Q);x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.scale(Q,Q);drawLists(x,cols[i],0,0,W,LIST_PT);
    newPage(doc,true,false,n+'  ·  Lists'+(cols.length>1?` (${i+1} of ${cols.length})`:''));doc.addImage(c.toDataURL('image/jpeg',.92),'JPEG',MARGIN,MARGIN+CAP,W,H);if(i%5===4)await new Promise(r=>setTimeout(r));}c.width=c.height=0;}
async function exportPack(){xo.paper=rider().paper;const d=pdfOf(),n=plot.name||'Stage plot';page(d,await composeCanvas('plan',false,2800),true);for(const [v,c] of [['front','Audience view (2D)'],['seat','Audience view (3D)'],['orbit','3D overview']]){const q=await viewCanvas(v,2200);if(q)page(d,q,false,n+'  ·  '+c);}
  await listPages(d,listSections(true).filter(s=>xo.lists||s.lx));
  d.setProperties({title:n});return offer(fileBase()+'-pack.pdf',d.output('arraybuffer'));}

/*@include names.js*/
/*@include rider-read.js*/
/*@include rider-files.js*/
/*@include rider-palette.js*/
/*@include photo-match.js*/
/*@include stageq-set.js*/
/*@include stageq-models.js*/
/*@include stageq.js*/
/*@include photo.js*/
/*@include layout.js*/

/* ---------- The How to Use guide (? Help, F1) ---------- */
/*@include help.js*/
const MANUAL='https://mastersymp.github.io/msp-stage-m/manual/MSP-StageM-User-Manual.pdf';
function openHelp(id){if($('#guide'))return;if($('#notice .newhere'))$('#notice').hidden=true;const S=[...HELP_SECTIONS,['keys','Keyboard shortcuts',helpKeysHTML()]];
  openModal('How to Use StageM',`<nav id="guideToc" aria-label="Guide sections">${S.map(([k,t])=>`<button type="button" data-g="${k}">${t}</button>`).join('')}<a href="${MANUAL}" target="_blank" rel="noopener">User Manual (PDF)</a></nav><div id="guide" tabindex="-1">${S.map(([k,t,h])=>`<section id="g-${k}"><h3>${t}</h3>${h}</section>`).join('')}</div>`);
  $('.modal').classList.add('guide');const g=$('#guide'),mark=()=>{const y=g.scrollTop+60,all=[...g.children],end=g.scrollTop+g.clientHeight>=g.scrollHeight-4;const on=end?all[all.length-1]:all.filter(s=>s.offsetTop-g.offsetTop<=y).pop()||all[0];
    document.querySelectorAll('#guideToc [data-g]').forEach(b=>{const is='g-'+b.dataset.g===on.id;if(is&&b.getAttribute('aria-current')!=='true'){const n=$('#guideToc');n.scrollLeft=b.offsetLeft-n.offsetLeft-16;}b.setAttribute('aria-current',is);});};
  const go=k=>{const s=$('#g-'+k);if(s)g.scrollTop=s.offsetTop-g.offsetTop;};g.addEventListener('scroll',mark);$('#guideToc').onclick=e=>{const b=e.target.closest('[data-g]');if(b){go(b.dataset.g);mark();}};g.onclick=e=>{if(e.target.closest('[data-act=report]'))openReport();};if(id)go(id);mark();}
$('#helpBtn').onclick=()=>openHelp();
document.addEventListener('keydown',e=>{if(e.key!=='F1')return;e.preventDefault();if(!$('#ov'))openHelp();});

/* ---------- Settings, splash and updates ----------
   The web version (renderer/web.js) keeps an offline copy and asks the site which version is newest. */
const VERSION='__STAGEM_VERSION__',BETA='__STAGEM_BETA__'==='yes',WEB=window.mspWeb||null,SITE='https://mastersymp.github.io/msp-stage-m/',LS_PREFS='msp.stagem.prefs.v1';
const prefs=Object.assign({splash:true,checkUpdates:true,skip:'',installed:false},(()=>{try{return JSON.parse(lsGet(LS_PREFS)||'{}');}catch(e){return {};}})());
const BETATAG='<span class="betatag">Beta</span>';
const savePrefs=()=>lsSet(LS_PREFS,JSON.stringify(prefs));
const verParts=v=>String(v||'').replace(/^v/,'').split(/[.-]/).slice(0,3).map(n=>parseInt(n,10)||0);
function isNewer(a,b){const x=verParts(a),y=verParts(b);for(let i=0;i<3;i++)if((x[i]||0)!==(y[i]||0))return (x[i]||0)>(y[i]||0);return false;}
function startSplash(){const el=$('#splash');$('#spVer').textContent='Version '+VERSION+(BETA?' beta':'');if(!prefs.splash){el.remove();return;}
  const ms=2400,hide=()=>{if(el.classList.contains('hide'))return;el.classList.add('hide');setTimeout(()=>el.remove(),600);};
  el.querySelector('.sp-load i').style.animationDuration=(ms-400)+'ms';el.addEventListener('pointerdown',hide);document.addEventListener('keydown',hide,{once:true});setTimeout(hide,ms);}
function banner(html,actions){const b=$('#notice');b.innerHTML=`<div class="ntext">${html}</div><div class="group">${actions.map((a,i)=>`<button type="button" class="btn${a.primary?' primary':''}" data-i="${i}">${esc(a.label)}</button>`).join('')}</div>`;b.hidden=false;
  b.onclick=e=>{const t=e.target.closest('[data-i]');if(!t)return;b.hidden=true;const a=actions[+t.dataset.i];if(a.run)a.run();};}
let updText='';
async function updateNow(){if(wouldLose()){openModal('Save this plot before updating',`<p class="note"><b>This browser’s storage is full, so your latest changes are not being kept.</b></p><p class="note">Updating now would lose them. Save the plot as a file first. You can open it again from Import/Export.</p><div class="group"><button class="btn primary" type="button" id="upFile">Save as a file</button><button class="btn" type="button" id="upGo">Update anyway</button></div>`);
    $('#upFile').onclick=()=>exportJSON();$('#upGo').onclick=()=>{letGo=snapshot();closeModal();updateNow();};return;}
  banner('<b>Update</b> Downloading the new version…',[]);const done=await WEB.reload();$('#notice').hidden=true;
  if(!done)banner('<b>Update</b> The new version is still downloading. Carry on working, and try again in a few minutes.',[{label:'Try again',primary:true,run:updateNow},{label:'Not now'}]);}
async function checkForUpdates(manual){const msg=t=>{updText=t;document.querySelectorAll('.updmsg').forEach(e=>e.textContent=t);};msg('Checking…');const site=await WEB.check(),latest=site&&site.version;
  if(!latest)return msg('Could not check. Connect to the internet and try again.');
  if(!isNewer(latest,VERSION))return msg(`You have the newest version (${VERSION}${BETA?' beta':''}).`);
  msg(`Version ${latest} is available.`);if(!manual&&prefs.skip===latest)return;
  if(manual)closeModal();
  banner(`<b>Update</b> StageM ${esc(latest)}${site.beta?' beta':''} is available (you have ${VERSION}${BETA?' beta':''}). ${wouldLose()?'<b>Storage is full,</b> so save this plot as a file before you update.':'Your plots are kept.'}`,[{label:'Update now',primary:true,run:updateNow},{label:"What's new",run:()=>window.open(SITE+'#versions','_blank','noopener')},{label:'Not now'},{label:'Skip this version',run:()=>{prefs.skip=latest;savePrefs();}}]);}
/* Installing: the browser's own question where there is one, otherwise the steps for this device. */
function installSteps(){const ua=navigator.userAgent,pad=/iPad/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1),ios=pad||/iPhone|iPod/.test(ua);
  if(ios&&/CriOS|EdgiOS|FxiOS/.test(ua))return {own:true,steps:['Tap <b>Share</b> (the square with an arrow). It is in the address bar or the browser menu.','Tap <b>Add to Home Screen</b>. You may need <b>View More</b> or to scroll down first.','Tap <b>Add</b>.'],note:'If you don’t see it, open this page in Safari.'};
  if(ios)return {own:true,steps:[`Tap <b>Share</b> (the square with an arrow).${pad?'':' If you don’t see it, tap the menu button beside the address first.'}`,'Tap <b>Add to Home Screen</b>. You may need <b>View More</b> or to scroll down first.','Leave <b>Open as Web App</b> on if it is shown, then tap <b>Add</b>.'],note:'If you opened this link inside another app, such as Instagram, open it in Safari first.'};
  if(/Android/.test(ua))return {steps:['Open the browser menu.','Tap <b>Install app</b> or <b>Add to Home screen</b>.','Tap <b>Install</b>.'],note:'If you don’t see it, open this page in Chrome.'};
  if(/Edg\//.test(ua))return {steps:['Click the install icon at the right of the address bar.','Click <b>Install</b>.'],note:'If there is no icon, look for <b>Apps</b> in the browser menu.'};
  if(/Chrome\//.test(ua))return {steps:['Click the install icon at the right of the address bar.','Click <b>Install</b>.'],note:'If there is no icon, open the ⋮ menu, then <b>Cast, save and share</b>, then <b>Install page as app</b>.'};
  if(/Macintosh/.test(ua)&&/Safari\//.test(ua))return {own:true,steps:['In the menu bar, open <b>File</b>.','Choose <b>Add to Dock</b>, then <b>Add</b>.'],note:'This needs macOS Sonoma or later. Chrome and Edge can install StageM too.'};
  return {steps:['Open this page in Chrome or Edge.','Click the install icon at the right of the address bar.'],note:''};}
async function installNow(){if(await WEB.install())closeModal();}
function openInstall(){const s=installSteps();
  openModal('Install StageM',`${lockup()}<p>StageM gets its own icon and window, and opens with no internet.</p><div id="insNow"><button class="btn primary" type="button">Install now</button></div><div id="insSteps"><ol class="steps">${s.steps.map(t=>`<li>${t}</li>`).join('')}</ol>${s.note?`<p class="note">${s.note}</p>`:''}</div>${s.own?'<p class="note"><b>Your plots:</b> the installed app starts empty, because Apple keeps it separate from the browser. To bring a plot over, use Import/Export → Plot file here, then Import/Export → Open a plot file in the app.</p>':''}`);
  $('#insNow button').onclick=installNow;showInstall();}
function showInstall(){$('#installBtn').hidden=!WEB||WEB.installed||prefs.installed;if($('#insNow')){$('#insNow').hidden=!WEB.canInstall();$('#insSteps').hidden=WEB.canInstall();}}
if(WEB){$('#installBtn').onclick=()=>WEB.canInstall()?installNow():openInstall();
  // A browser only offers to install what isn't installed, so an offer after removing the app brings the button back.
  WEB.onInstall(what=>{const done=what==='installed';if(prefs.installed!==done){prefs.installed=done;savePrefs();}if(done){if($('#insNow'))closeModal();toast('StageM is installed. Open it from your apps.');}showInstall();});showInstall();}
/* Settings → About, where the other MSP apps keep updates, and the same thing in a window from the logo. */
function aboutHTML(){const box=(k,l)=>`<label class="chk"><input type="checkbox" data-pref="${k}" ${prefs[k]?'checked':''}> ${l}</label>`;
  return `<p class="note"><b>MSP StageM</b> ${VERSION}${BETA?' '+BETATAG:''} by MasterSym Productions.${BETA?' A beta has the newest features but has had less testing, so check your exports before a show.':''}</p><div class="about">${box('splash','Show the splash screen at the start')}${WEB?box('checkUpdates','Tell me when a new version is available'):''}</div>${WEB?`<div><button class="btn primary" type="button" data-ab="check">Check for updates now</button></div><p class="note updmsg" role="status">${esc(updText)}</p>`:`<p class="note">This is a one-file copy that doesn’t update itself. The app: <a href="${SITE}" target="_blank" rel="noopener">${SITE.slice(8)}</a></p>`}<div class="group"><button class="btn" type="button" data-ab="help">How to use StageM</button><button class="btn" type="button" data-ab="bug">Report a bug…</button></div>`;}
function wireAbout(el){el.querySelector('[data-ab=help]').onclick=()=>openHelp();el.querySelector('[data-ab=bug]').onclick=openReport;el.querySelectorAll('[data-pref]').forEach(c=>c.onchange=()=>{prefs[c.dataset.pref]=c.checked;savePrefs();});if(WEB)el.querySelector('[data-ab=check]').onclick=()=>checkForUpdates(true);}
function openAbout(){openModal('About MSP StageM',lockup()+aboutHTML());wireAbout($('#mBody'));$('#mBody').onchange=()=>{if(inspTab==='about')renderInspector();};}
$('.brand').onclick=openAbout;$('#hdrVer').innerHTML='v'+VERSION+(BETA?BETATAG:'');

/*@include report.js*/

/* ---------- Boot ---------- */
window.addEventListener('pagehide',()=>keepDraft());window.addEventListener('beforeunload',e=>{if(wouldLose()){e.preventDefault();e.returnValue='';}}); // the browser asks before work that could not be kept is lost
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')keepDraft();});
try{slot=sessionStorage.getItem(SS_TAB)||'';}catch(e){}if(!/^\w{1,20}$/.test(slot))newSlot();
let start=null,broken='';loadGear();renderPalette();
for(const k of [LS_DRAFT+slot,LS_KEY]){const d=lsGet(k);if(!d||d===broken)continue;try{const p=JSON.parse(d);if(!p||!Array.isArray(p.items))throw Error('not a plot');setPlot(p,false,true);start=p;break;}catch(e){console.warn('StageM: a stored draft could not be opened',e);broken=broken||d;}}
if(!start)setPlot(TEMPLATES.church.make(),false,true);
if(start){dirty=!isSaved(snapshot());if(!dirty)lastSaved=snapshot();else if(!lsGet(LS_DRAFT+slot))lsSet(LS_DRAFT+slot,snapshot());}updateStatus();
meetTabs();setTimeout(()=>{if(broken)banner('The plot you had open is damaged and could not be opened.',[{label:'Save it as a file',primary:true,run:()=>offer('stagem-damaged-plot.txt',broken)},{label:'Close'}]);
  else{const L=leftovers();if(L.length)banner(`<b>Unsaved work</b> ${L.length===1?`“${esc(L[0].plot.name||'Untitled plot')}” was`:L.length+' plots were'} left in a tab that was closed.`,[L.length===1?{label:'Open it',primary:true,run:()=>openLeftover(L[0].key)}:{label:'See them',primary:true,run:()=>$('#libBtn').click()},{label:'Not now'}]);else if(!start&&!prefs.seenHelp){banner('<b class="newhere">New to StageM?</b> The guide shows you how to make your first plot.',[{label:'Open the guide',primary:true,run:()=>openHelp()},{label:'Not now'}]);prefs.seenHelp=true;savePrefs();}}},700);
applyLayout();requestAnimationFrame(fit);
setMode(mode);setTimeout(phTidy,8000);
startSplash();
if(WEB&&location.hash==='#install'){history.replaceState(null,'',location.pathname+location.search);if(!WEB.installed)openInstall();}
if(location.hash==='#report'){history.replaceState(null,'',location.pathname+location.search);openReport();}
if(prefs.checkUpdates&&WEB)setTimeout(()=>checkForUpdates(false),4000);
})();
