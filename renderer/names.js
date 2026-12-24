/* ---------- Names on the plan ----------
   Names are drawn above all the gear. Each one has a list of places it may go, best first, and takes the one that
   covers the least: other names count most, then small gear, then walls and big gear. */
// widths of the label font (Barlow Condensed 600) from space to ~, in hundredths of the text size
const NAME_W=[20,27,31,61,43,77,58,15,28,28,36,44,20,32,21,39,45,27,43,46,43,43,39,43,42,25,22,44,44,44,41,76,46,46,46,47,43,41,46,48,22,44,48,41,54,51,47,46,45,46,43,45,48,47,66,46,46,41,33,39,33,41,40,21,43,44,42,44,43,29,43,44,21,21,43,20,66,44,43,44,44,31,40,28,44,41,59,42,40,37,32,17,32,48];
function nameWidth(t,f){let w=0;for(const ch of String(t)){const c=ch.codePointAt(0);w+=NAME_W[c-32]||(c>0x2e80?100:c<32||c===183?22:50);}return w*f/100;}
/* names: {w,h,at:[[x,y,cost]]} with x,y the middle of the text. gear: {x0,y0,x1,y1,k}, k is how bad it is to cover it.
   edge: names should stay inside it. Returns the chosen place of each name. */
function placeNames(names,gear,edge){
  const C=120,far=[],cells=new Map(),near=(b,fn)=>{const i0=Math.floor(b.x0/C),i1=Math.floor(b.x1/C),j0=Math.floor(b.y0/C),j1=Math.floor(b.y1/C);if((i1-i0+1)*(j1-j0+1)>400)return false;for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)fn(i+'|'+j);return true;};
  const add=o=>{if(!near(o,k=>{const a=cells.get(k);if(a)a.push(o);else cells.set(k,[o]);}))far.push(o);};
  gear.forEach(add);
  const all=[],pick=names.map(()=>null),spot=names.map(()=>null);let turn=0,work=1.2e6; // on a very crowded plan the last names stay in their usual place, so drawing stays quick
  const cost=(b,self,most)=>{const area=(b.x1-b.x0)*(b.y1-b.y0)||1;let c=0;turn++;
    const hit=o=>{work--;if(o.seen===turn||o===self||o.gone)return;o.seen=turn;const w=Math.min(b.x1,o.x1)-Math.max(b.x0,o.x0),h=Math.min(b.y1,o.y1)-Math.max(b.y0,o.y0);if(w>0&&h>0)c+=o.k*(.15+.85*w*h/Math.min(area,Math.max(1,(o.x1-o.x0)*(o.y1-o.y0))));};
    if(edge){const w=Math.max(0,Math.min(b.x1,edge.x1)-Math.max(b.x0,edge.x0)),h=Math.max(0,Math.min(b.y1,edge.y1)-Math.max(b.y0,edge.y0));c+=20*(1-w*h/area);}
    for(const o of far){hit(o);if(c>most)return c;}
    if(!near(b,k=>{const a=cells.get(k);if(a&&c<=most)for(const o of a)hit(o);}))for(const a of cells.values()){for(const o of a)hit(o);if(c>most)return c;}
    return c;};
  for(let round=0;round<2;round++)names.forEach((n,i)=>{if(work<0&&round)return;let best=Infinity,at=null,box=null;
    for(const a of n.at){const extra=a[2]||0;if(extra>=best)continue;const b={x0:a[0]-n.w/2,x1:a[0]+n.w/2,y0:a[1]-n.h/2,y1:a[1]+n.h/2,k:40},c=extra+cost(b,spot[i],best-extra);if(c<best){best=c;at=a;box=b;}if(best<=0||work<0)break;}
    if(at&&at!==pick[i]){if(spot[i])spot[i].gone=true;pick[i]=at;spot[i]=box;add(box);}});
  return pick;
}
/* the places around a piece of gear: under it first, then above, beside and further out */
function placesAround(x,y,ex,ey,w,f){const lo=y+ey+f*.95,hi=y-ey-f*.95,sx=ex+w/2+f*.4,o=[[x,lo,0],[x,hi,.6]];
  for(const s of [1,-1])o.push([x+s*sx,y,.9],[x+s*(ex*.5+w*.3),lo,1.1],[x+s*(ex*.5+w*.3),hi,1.4],[x+s*sx,y+f*1.1,1.5],[x+s*sx,y-f*1.1,1.6]);
  for(let r=1;r<=4;r++){const d=f*1.25*r;o.push([x,lo+d,1.6+r],[x,hi-d,1.8+r]);for(const s of [1,-1])o.push([x+s*(sx+d),y,1.9+r],[x+s*w*.55,lo+d,2.1+r],[x+s*w*.55,hi-d,2.2+r],[x+s*(sx+d),y+d,2.4+r],[x+s*(sx+d),y-d,2.5+r]);}
  return o;}
/* the places along a truss or bar, for its name */
function placesAlong(x,y,L,a,ex,ey,f,w){const o=[],c=Math.cos(a),s=Math.sin(a),flat=Math.abs(s)<.1,upright=Math.abs(c)<.1;const oy=(flat?ey:f*.4)+f*.95,ox=upright?ex+w/2+f*.4:0;
  for(const k of [0,-.125,.125,-.25,.25,-.375,.375])for(const side of [1,-1])o.push([x+c*L*k+(upright?side*ox:0),y+s*L*k+(upright?0:side*oy),Math.abs(k)*2+(side<0?.3:0)]);
  for(const side of [1,-1])o.push([x+side*(ex+w/2+f*.4),y,1.5]);
  return o.concat(placesAround(x,y,ex,ey,w,f).slice(1).map(q=>[q[0],q[1],q[2]+1]));}
/* what a name should keep off: the gear's box, cut into short pieces when it is long and turned */
function gearBoxes(x,y,w,h,rot,k){const a=rot*Math.PI/180,c=Math.cos(a),s=Math.sin(a),L=Math.max(w,h),S=Math.max(4,Math.min(w,h)),n=Math.abs(c*s)>.05?Math.min(24,Math.max(1,Math.round(L/S))):1,ww=w>=h?w/n:w,hh=w>=h?h:h/n,ex=(Math.abs(ww*c)+Math.abs(hh*s))/2,ey=(Math.abs(ww*s)+Math.abs(hh*c))/2,o=[];
  for(let i=0;i<n;i++){const t=((i+.5)/n-.5)*L,dx=w>=h?t*c:-t*s,dy=w>=h?t*s:t*c;o.push({x0:x+dx-ex,x1:x+dx+ex,y0:y+dy-ey,y1:y+dy+ey,k});}return o;}
