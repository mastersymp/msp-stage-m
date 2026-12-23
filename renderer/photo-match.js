/* Photo matching: work out where a photo was taken from, given points of the stage marked in it.
   Plan metres: x across (house left to right), y from the back of the stage towards the audience, z up from the audience floor.
   Pure maths, no page access, so it can be tested on its own. */
const StageCam=(()=>{
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  // q = [x, y, z, yaw, pitch, roll, ln(focal length in photo pixels)]
  function camera(q,w,h){const [x,y,z,a,p,r,lf]=q,ca=Math.cos(a),sa=Math.sin(a),cp=Math.cos(p),sp=Math.sin(p),cr=Math.cos(r),sr=Math.sin(r);
    const F=[sa*cp,-ca*cp,sp],R0=[ca,sa,0],U0=[-sa*sp,ca*sp,cp];
    return {q,w,h,C:[x,y,z],F,R:R0.map((v,i)=>v*cr+U0[i]*sr),U:U0.map((v,i)=>v*cr-R0[i]*sr),f:Math.exp(lf)};}
  function project(c,P){const d=sub([P.x,P.y,P.z],c.C),z=dot(d,c.F);if(z<.05)return null;return {x:c.w/2+c.f*dot(d,c.R)/z,y:c.h/2-c.f*dot(d,c.U)/z,d:z};}
  function ray(c,x,y){const a=(x-c.w/2)/c.f,b=(c.h/2-y)/c.f;const d=c.F.map((v,i)=>v+c.R[i]*a+c.U[i]*b),l=Math.hypot(...d);return {o:c.C,d:d.map(v=>v/l)};}
  // where a ray meets the plane axis = value (axis 'x','y' or 'z'); null when it never does
  function plane(r,axis,v){const i={x:0,y:1,z:2}[axis];if(Math.abs(r.d[i])<1e-4)return null;const t=(v-r.o[i])/r.d[i];return t>.05&&t<400?{x:r.o[0]+r.d[0]*t,y:r.o[1]+r.d[1]*t,z:r.o[2]+r.d[2]*t}:null;}
  // the point of the segment A-B that is nearest to a ray
  function along(r,A,B){const a=[A.x,A.y,A.z],u=sub([B.x,B.y,B.z],a),w0=sub(a,r.o),uu=dot(u,u),ud=dot(u,r.d),den=uu-ud*ud;let t=den<1e-9?.5:(ud*dot(w0,r.d)-dot(w0,u))/den;t=Math.max(0,Math.min(1,t));return {x:a[0]+u[0]*t,y:a[1]+u[1]*t,z:a[2]+u[2]*t,t};}
  function solveLin(M,v){const n=v.length,A=M.map((r,i)=>[...r,v[i]]);for(let i=0;i<n;i++){let p=i;for(let k=i+1;k<n;k++)if(Math.abs(A[k][i])>Math.abs(A[p][i]))p=k;[A[i],A[p]]=[A[p],A[i]];if(Math.abs(A[i][i])<1e-14)return null;for(let k=0;k<n;k++)if(k!==i){const f=A[k][i]/A[i][i];for(let j=i;j<=n;j++)A[k][j]-=f*A[i][j];}}return A.map((r,i)=>r[n]/r[i]);}
  function residuals(q,pts,w,h,pri){const c=camera(q,w,h),S=Math.max(w,h),out=[];
    for(const p of pts){const d=sub([p.x,p.y,p.z],c.C),zz=dot(d,c.F),z=Math.max(zz,.15),pen=zz<.15?(.15-zz):0;out.push((w/2+c.f*dot(d,c.R)/z-p.u)/S+pen,(h/2-c.f*dot(d,c.U)/z-p.v)/S+pen);}
    out.push((q[6]-pri.lf)*pri.wf,q[5]*.03);return out;}
  const cost=r=>r.reduce((a,v)=>a+v*v,0);
  function refine(q,pts,w,h,pri,n){let r=residuals(q,pts,w,h,pri),c=cost(r),lam=1e-2;const H=[1e-4,1e-4,1e-4,1e-5,1e-5,1e-5,1e-5];
    for(let it=0;it<n;it++){const J=H.map((e,j)=>{const p=q.slice();p[j]+=e;return residuals(p,pts,w,h,pri).map((v,i)=>(v-r[i])/e);});
      const M=J.map(a=>J.map(b=>a.reduce((s,v,i)=>s+v*b[i],0))),g=J.map(a=>-a.reduce((s,v,i)=>s+v*r[i],0));let ok=false;
      for(let k=0;k<8;k++){const s=solveLin(M.map((row,i)=>row.map((v,j)=>i===j?v*(1+lam)+1e-12:v)),g);if(s){const p=q.map((v,i)=>v+s[i]),rr=residuals(p,pts,w,h,pri),cc=cost(rr);if(isFinite(cc)&&cc<c){const gain=(c-cc)/c;q=p;r=rr;c=cc;lam=Math.max(lam/8,1e-9);ok=gain>1e-7;break;}}lam*=5;}
      if(!ok)break;}
    return {q,c};}
  /* pts: [{x,y,z,u,v}] stage points in metres with their photo pixels. o: {box:{x0,y0,x1,y1}, z, f35 (from the photo's own data), warm (last answer)} */
  function solve(pts,w,h,o){const S=Math.max(w,h);const run=(f35)=>{const pri={lf:Math.log(f35?f35/36*S:.78*S),wf:f35?.05:.008};let best=null;
      const go=(q,n)=>{const r=refine(q,pts,w,h,pri,n);if(!best||r.c<best.c)best=r;};
      if(o.warm)go(o.warm.slice(),25);
      if(!o.warm||best.c>1e-4){const b=o.box,cx=(b.x0+b.x1)/2,sw=b.x1-b.x0;for(const yaw of [0,-.6,.6])for(const D of [.9,2.2])for(const z of [1.7,5]){const d=D*sw;go([cx-Math.sin(yaw)*d,b.y1+Math.cos(yaw)*d,o.z+z,yaw,-Math.atan2(z-1,d),0,pri.lf],40);}go(best.q,60);}
      return best;};
    let b=run(o.f35);const err=q=>{const r=residuals(q,pts,w,h,{lf:0,wf:0}).slice(0,pts.length*2);return Math.sqrt(cost(r)/pts.length);};
    if(o.f35&&err(b.q)>.008){const n=run(null);if(err(n.q)<err(b.q)*.5)b=n;} // a cropped photo no longer matches its own lens data
    const c=camera(b.q,w,h);c.err=err(b.q);c.ok=c.err<.03&&pts.every(p=>project(c,p));return c;}
  // the lens, as a 35 mm equivalent, that a phone or camera writes into its JPEG files
  function f35(buf){try{const d=new DataView(buf);if(d.getUint16(0)!==0xffd8)return null;let o=2;while(o<d.byteLength-12){const m=d.getUint16(o),n=d.getUint16(o+2);if(m===0xffe1&&d.getUint32(o+4)===0x45786966){const t=o+10,le=d.getUint16(t)===0x4949,u2=a=>d.getUint16(t+a,le),u4=a=>d.getUint32(t+a,le);
        const find=(ifd,tag)=>{for(let i=0,c=u2(ifd);i<c;i++){const e=ifd+2+i*12;if(u2(e)===tag)return u2(e+2)===3?u2(e+8):u4(e+8);}return null;};const ex=find(u4(4),0x8769);const v=ex?find(ex,0xa405):null;return v>=8&&v<=600?v:null;}
      if((m&0xff00)!==0xff00||m===0xffda)return null;o+=2+n;}}catch(e){}return null;}
  return {camera,project,ray,plane,along,solve,f35};
})();
