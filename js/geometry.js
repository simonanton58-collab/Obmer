function faces(){const n=s.p.length,sg=s.p.reduce((v,p,i)=>{const q=s.p[(i+1)%n];return v+p[0]*q[1]-q[0]*p[1]},0)<0?-1:1;
const f=walls().map(([a,b,i])=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,u=[(b[0]-a[0])/l,(b[1]-a[1])/l],nv=[u[1]*sg,-u[0]*sg],base=s.tw[i]??s.t,profile=profile240(i),t=profile?Math.max(...profile.map(v=>v[1])):base,sh=p=>{const th=thicknessAt240(profile,((p[0]-a[0])*u[0]+(p[1]-a[1])*u[1])/l,base);return[p[0]+nv[0]*th,p[1]+nv[1]*th]};return{a,b,u,t,profile,sh,o0:sh(a),o1:sh(b)}});
f.forEach((w,i)=>{const v=f[i+1]||(s.closed?f[0]:null);if(!v)return;const cr=w.u[0]*v.u[1]-w.u[1]*v.u[0];if(Math.abs(cr)<.05)return;
const p=w.sh(w.a),q=v.sh(v.a);let x;if(w.profile||v.profile){const u=w.profile?w.sh(at(w.a,w.b,Math.hypot(w.b[0]-w.a[0],w.b[1]-w.a[1])*w.profile.at(-2)[0])):p, a=w.sh(w.b), b=v.profile?v.sh(at(v.a,v.b,Math.hypot(v.b[0]-v.a[0],v.b[1]-v.a[1])*v.profile[1][0])):v.sh(v.b);x=OBMERCore.intersection(u,a,q,b)?.p;if(!x)return}else{const k=((q[0]-p[0])*v.u[1]-(q[1]-p[1])*v.u[0])/cr;x=[p[0]+w.u[0]*k,p[1]+w.u[1]*k]}if(Math.hypot(x[0]-w.b[0],x[1]-w.b[1])<=Math.max(w.t,v.t,1)*6){w.o1=x;v.o0=x}});return f}
function solve(){const W=walls(),ax=W.map(([a,b])=>Math.abs(a[1]-b[1])<1?1:Math.abs(a[0]-b[0])<1?0:-1);
const C=W.filter(w=>s.m[w[2]]).map(w=>[w[2],(w[2]+1)%s.p.length,s.m[w[2]]]).concat(s.d.filter(d=>d[2]),(s.locks||[]).filter(q=>q.kind==='outer'&&W[q.i]).map(q=>[q.i,(q.i+1)%s.p.length,q.value]));
for(let k=0;k<3000;k++){for(const[i,j,L]of C){const p=s.p[i],q=s.p[j],x=q[0]-p[0],y=q[1]-p[1],r=Math.hypot(x,y)||1,f=(r-L)/r/2;p[0]+=x*f;p[1]+=y*f;q[0]-=x*f;q[1]-=y*f}
W.forEach(([a,b],i)=>{const n=ax[i];if(n>=0)a[n]=b[n]=(a[n]+b[n])/2})}
return C.some(([i,j,L])=>Math.abs(len(s.p[i],s.p[j])-L)>5)}
const at=(a,b,d)=>{const k=d/(Math.hypot(b[0]-a[0],b[1]-a[1])||1);return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]};
const rect=w=>{const l=Math.hypot(w.b[0]-w.a[0],w.b[1]-w.a[1])||1,nx=-(w.b[1]-w.a[1])/l*w.t/2,ny=(w.b[0]-w.a[0])/l*w.t/2;return[[w.a[0]+nx,w.a[1]+ny],[w.b[0]+nx,w.b[1]+ny],[w.b[0]-nx,w.b[1]-ny],[w.a[0]-nx,w.a[1]-ny]]};
const near=(a,b,t)=>{const A=scr(a),B=scr(b),dx=B[0]-A[0],dy=B[1]-A[1],k=Math.max(0,Math.min(1,((t[0]-A[0])*dx+(t[1]-A[1])*dy)/(dx*dx+dy*dy||1)));return{k,d:Math.hypot(t[0]-A[0]-k*dx,t[1]-A[1]-k*dy)}};
function pick(i,side=1){xs=i;sel=dsel=fs=os=-1;const w=s.x[i];showPartitionFace(w,side);$('xt').value=w.t;$('xo').value='';draw()}
const gap=(w,[o,d])=>{const p=at(w.a,w.b,o),q=at(w.a,w.b,o+d),r=rect(w),nx=r[0][0]-w.a[0],ny=r[0][1]-w.a[1];return[[p[0]+nx,p[1]+ny],[q[0]+nx,q[1]+ny],[q[0]-nx,q[1]-ny],[p[0]-nx,p[1]-ny]]};
const doors=w=>(w.o||[]).filter(([o,d])=>Number.isFinite(o)&&Number.isFinite(d)&&o>=0&&d>0&&o+d<=len(w.a,w.b)+1).sort((a,b)=>a[0]-b[0]);
function union(P){const E=P.flatMap(p=>p.map((a,i)=>[a,p[(i+1)%p.length]])),inside=(x,y)=>P.some(p=>{let n=false;p.forEach((a,i)=>{const b=p[(i+1)%p.length];if((a[1]>y)!=(b[1]>y)&&x<a[0]+(y-a[1])/(b[1]-a[1])*(b[0]-a[0]))n=!n});return n}),out=new Map();
for(const[a,b]of E){const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);if(l<1)continue;const T=[0,1];
for(const[c,d]of E){const ex=d[0]-c[0],ey=d[1]-c[1],cr=dx*ey-dy*ex;
if(Math.abs(cr)>1e-6){const t=((c[0]-a[0])*ey-(c[1]-a[1])*ex)/cr,u=((c[0]-a[0])*dy-(c[1]-a[1])*dx)/cr;if(t>0&&t<1&&u>=-1e-6&&u<=1+1e-6)T.push(t)}
for(const p of[c,d]){const t=((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l/l;if(t>0&&t<1&&Math.abs((p[0]-a[0])*dy-(p[1]-a[1])*dx)/l<1)T.push(t)}}
T.sort((x,y)=>x-y);for(let i=1;i<T.length;i++){if((T[i]-T[i-1])*l<1)continue;const at_=t=>[a[0]+dx*t,a[1]+dy*t],p=at_(T[i-1]),q=at_(T[i]),m=at_((T[i-1]+T[i])/2),nx=-dy/l,ny=dx/l;
if(inside(m[0]+nx,m[1]+ny)!=inside(m[0]-nx,m[1]-ny))out.set([p,q].map(v=>Math.round(v[0])+','+Math.round(v[1])).sort().join(';'),[p,q])}}
return[...out.values()]}
function solids(){const P=[];faces().forEach((w,i)=>{if(!w.t)return;if(w.profile){let from=0;for(const q of s.o.filter(q=>q.w==i).sort((a,b)=>a.off-b.off)){P.push(...wallRuns240(w,from,q.off));from=q.off+q.wd}P.push(...wallRuns240(w,from));return}let a=w.a,o=w.o0;for(const q of s.o.filter(q=>q.w==i).sort((x,y)=>x.off-y.off)){const p=at(w.a,w.b,q.off),e=at(w.a,w.b,q.off+q.wd);P.push([a,p,w.sh(p),o]);a=e;o=w.sh(e)}P.push([a,w.b,w.o1,o])});
return P.concat(partitionSolids())}
function straighten(w,end){const m=w[end],o=w[end=='a'?'b':'a'],dx=Math.abs(m[0]-o[0]),dy=Math.abs(m[1]-o[1]);if(dy<dx*.2)m[1]=o[1];else if(dx<dy*.2)m[0]=o[0]}
function attach(w,end){const e=w[end],o=w[end=='a'?'b':'a'],l=Math.hypot(e[0]-o[0],e[1]-o[1])||1,u=[(e[0]-o[0])/l,(e[1]-o[1])/l];let best=null;
for(const[c,d]of walls().concat(s.x.filter(x=>x!=w).map(x=>[x.a,x.b]))){const vx=d[0]-c[0],vy=d[1]-c[1],cr=u[0]*vy-u[1]*vx;if(Math.abs(cr)<1)continue;
const t=((c[0]-o[0])*vy-(c[1]-o[1])*vx)/cr,k=((c[0]-o[0])*u[1]-(c[1]-o[1])*u[0])/cr;if(k>-.02&&k<1.02&&t>50&&Math.abs(t-l)<200&&(best===null||Math.abs(t-l)<Math.abs(best-l)))best=t}
if(best!==null)w[end]=[o[0]+u[0]*best,o[1]+u[1]*best]}
const tidy=(w,ends)=>{for(const e of ends){straighten(w,e);attach(w,e)}};
// Keep the reference to the outer wall after dragging; dimensions are recalculated from this anchor.
function refreshWallAnchor(w){const W=walls();let best=-1,dist=Infinity;for(let i=0;i<W.length;i++){const[a,b]=W[i],dx=b[0]-a[0],dy=b[1]-a[1],ll=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((w.a[0]-a[0])*dx+(w.a[1]-a[1])*dy)/ll)),px=a[0]+dx*t,py=a[1]+dy*t,d=Math.hypot(w.a[0]-px,w.a[1]-py);if(d<dist){dist=d;best=i}}w.w=dist<=180?best:undefined;}

// Junctions use exact coincident axes. A corner is filled on its outer side without
// moving measured endpoints or altering opening offsets (shared by Canvas, DXF and 3D).
function junctionFills(X=s.x){
 const out=[],eps=1;
 for(let i=0;i<X.length;i++)for(let j=i+1;j<X.length;j++){
  const w=X[i],v=X[j];
  for(const a of ['a','b'])for(const b of ['a','b']){
   const p=w[a],q=v[b];if(Math.hypot(p[0]-q[0],p[1]-q[1])>eps)continue;
   const o=w[a==='a'?'b':'a'],r=v[b==='a'?'b':'a'],l=Math.hypot(o[0]-p[0],o[1]-p[1]),m=Math.hypot(r[0]-q[0],r[1]-q[1]);if(l<1||m<1)continue;
   // Do not fill an actual door opening at either end.
   const clear=(wall,end,L)=>!doors(wall).some(([off,wd])=>end==='a'?off<1:off+wd>L-1);
   if(!clear(w,a,l)||!clear(v,b,m))continue;
   const u=[(o[0]-p[0])/l,(o[1]-p[1])/l],t=[(r[0]-q[0])/m,(r[1]-q[1])/m],cross=u[0]*t[1]-u[1]*t[0];if(Math.abs(cross)<.05)continue;
   const sign=Math.sign(cross),n=[u[1]*sign,-u[0]*sign],k=[-t[1]*sign,t[0]*sign];
   const P=[p[0]+n[0]*w.t/2,p[1]+n[1]*w.t/2],Q=[q[0]+k[0]*v.t/2,q[1]+k[1]*v.t/2];
   const hit=OBMERCore.intersection(P,[P[0]+u[0],P[1]+u[1]],Q,[Q[0]+t[0],Q[1]+t[1]]);
   if(!hit||Math.hypot(hit.p[0]-p[0],hit.p[1]-p[1])>Math.max(w.t,v.t)*3)continue;
   out.push([p.slice(),P,hit.p,Q]);
  }
 }
 return out;
}
function partitionSolids(){
 const P=[];
 for(const w of s.x){const r=rect(w);let a=r[0],b=r[3];for(const x of doors(w)){const q=gap(w,x);P.push([a,q[0],q[3],b]);a=q[1];b=q[2]}P.push([a,r[1],r[2],b])}
 return P.concat(junctionFills());
}
function wallSnapCandidates(w){
 return walls().map(([a,b,i])=>({a,b,t:0,outer:i})).concat(s.x.filter(x=>x!==w).map(x=>({a:x.a,b:x.b,t:x.t,wall:x})));
}
// Endpoint has precedence over a projection near the end of another wall.
// Tolerance is zoom-aware, while still snapping through the visible wall thickness.
function closestWallSnap(point,w,limit=Math.max(25,Math.min(180,18/Math.max(.001,z)))){
 let segment=null,node=null;
 for(const v of wallSnapCandidates(w)){
  const dx=v.b[0]-v.a[0],dy=v.b[1]-v.a[1],ll=dx*dx+dy*dy;if(ll<1)continue;
  const t=Math.max(0,Math.min(1,((point[0]-v.a[0])*dx+(point[1]-v.a[1])*dy)/ll));
  const q=[v.a[0]+t*dx,v.a[1]+t*dy],d=Math.hypot(q[0]-point[0],q[1]-point[1]),radius=limit+v.t/2;
  if(d<=radius&&(!segment||d<segment.d))segment={p:q,d,v};
  for(const end of ['a','b']){
   const p=v[end],dist=Math.hypot(p[0]-point[0],p[1]-point[1]);
   if(dist<=Math.min(radius,Math.max(80,v.t/2+30))&&(!node||dist<node.d))node={p:p.slice(),d:dist,v,end};
  }
 }
 return node&&(!segment||node.d<=segment.d+Math.max(60,limit,node.v.t/2))?node:segment;
}
// Capture exact L/T connections before editing. The graph is derived from existing
// geometry, so older saved plans require no new IDs or schema migration.
function partitionLinks(w){
 const links=[],dx=w.b[0]-w.a[0],dy=w.b[1]-w.a[1],ll=dx*dx+dy*dy;if(ll<1)return links;
 for(const v of s.x)if(v!==w)for(const e of ['a','b']){
  const p=v[e],t=((p[0]-w.a[0])*dx+(p[1]-w.a[1])*dy)/ll;
  if(t<-.001||t>1.001)continue;
  const q=[w.a[0]+t*dx,w.a[1]+t*dy];if(Math.hypot(q[0]-p[0],q[1]-p[1])>1)continue;
  const atEnd=Math.hypot(p[0]-w.a[0],p[1]-w.a[1])<=1?'a':Math.hypot(p[0]-w.b[0],p[1]-w.b[1])<=1?'b':null;
  links.push({v,e,t,atEnd,a:v.a.slice(),b:v.b.slice(),doors:(v.o||[]).map(d=>d.slice())});
 }
 return links;
}
function followPartitionLinks(w,links){
 for(const l of links){
  if(l.atEnd){l.v[l.e]=w[l.atEnd].slice();continue}
  const hit=OBMERCore.intersection(l.a,l.b,w.a,w.b);
  l.v[l.e]=hit&&hit.k>=0&&hit.k<=1?hit.p:at(w.a,w.b,Math.max(0,Math.min(1,l.t))*Math.hypot(w.b[0]-w.a[0],w.b[1]-w.a[1]));
 }
}
function slidingAnchors(w){
 const segments=walls().map(([a,b])=>[a,b]).concat(s.x.filter(v=>v!==w).filter(v=>!['a','b'].some(e=>['a','b'].some(f=>Math.hypot(w[e][0]-v[f][0],w[e][1]-v[f][1])<=1))).map(v=>[v.a,v.b]));
 return OBMERCore.anchors(w,segments);
}

// A partition is stored by its center axis, but field dimensions refer to its
// visible side faces. Determine each side's end by intersecting the actual
// adjacent face/contour, not by using the center node. All units are mm.
function partitionFaceSpan(w,side=1){
 side=side<0?-1:1;
 const L=Math.hypot(w.b[0]-w.a[0],w.b[1]-w.a[1]);if(L<1)return {a:w.a.slice(),b:w.b.slice(),from:0,to:L,length:L,side};
 const u=[(w.b[0]-w.a[0])/L,(w.b[1]-w.a[1])/L],n=[-u[1]*side,u[0]*side],
 face=d=>[w.a[0]+u[0]*d+n[0]*w.t/2,w.a[1]+u[1]*d+n[1]*w.t/2],
 A=face(0),B=face(L);
 function cut(end){
  const node=w[end],atEnd=end==='a'?0:L,dir=end==='a'?1:-1,d=[u[0]*dir,u[1]*dir],cuts=[];
  const pointCut=(a,b)=>{const hit=OBMERCore.intersection(A,B,a,b);return hit?hit.t*L:null};
  // Outer contour is modeled on the room's finished (inside) face.
  for(const [a,b] of walls()){
   const v=[b[0]-a[0],b[1]-a[1]],l=Math.hypot(...v);if(l<1)continue;
   const p=[node[0]-a[0],node[1]-a[1]],t=(p[0]*v[0]+p[1]*v[1])/(l*l),dist=Math.abs(p[0]*v[1]-p[1]*v[0])/l;
   if(dist>1||t<-.001||t>1.001)continue;
   const q=pointCut(a,b);if(q!==null&&Math.abs(q-atEnd)<=w.t*3)cuts.push({q,priority:3});
  }
  for(const v of s.x){
   if(v===w)continue;
   const dx=v.b[0]-v.a[0],dy=v.b[1]-v.a[1],l=Math.hypot(dx,dy);if(l<1)continue;
   const t=((node[0]-v.a[0])*dx+(node[1]-v.a[1])*dy)/(l*l),distance=Math.abs((node[0]-v.a[0])*dy-(node[1]-v.a[1])*dx)/l;
   if(distance>1||t<-.001||t>1.001||Math.abs(u[0]*dy-u[1]*dx)/l<.05)continue;
   // If a wall actually opens into a doorway, there is no solid side at that point.
   if(doors(v).some(([o,wd])=>t*l>o+1&&t*l<o+wd-1))continue;
   const endpoint=Math.hypot(node[0]-v.a[0],node[1]-v.a[1])<=1?'a':Math.hypot(node[0]-v.b[0],node[1]-v.b[1])<=1?'b':null;
   const normal=[-dy/l,dx/l],toward=Math.sign(normal[0]*d[0]+normal[1]*d[1])||1;
   let factor=toward;
   if(endpoint){
    const away=endpoint==='a'?[dx/l,dy/l]:[-dx/l,-dy/l];
    // Inner corner: trim to near face. Outer corner: continue to far face.
    const inner=n[0]*away[0]+n[1]*away[1]>0;
    if(!inner){
     // The rendered miter is capped for very acute angles and doors at the node.
     const ownDoor=doors(w).some(([o,wd])=>end==='a'?o<1:o+wd>L-1);
     const neighborDoor=doors(v).some(([o,wd])=>endpoint==='a'?o<1:o+wd>l-1);
     if(ownDoor||neighborDoor)continue;
     factor=-toward;
    }
   }
   const shift=p=>[p[0]+normal[0]*factor*v.t/2,p[1]+normal[1]*factor*v.t/2],q=pointCut(shift(v.a),shift(v.b));
   if(q!==null&&Math.hypot(q-atEnd,w.t/2)<=Math.max(w.t,v.t)*3)cuts.push({q,priority:endpoint?1:2});
  }
  if(!cuts.length)return atEnd;
  // Fixed boundary / through-wall wins over a nearby secondary corner.
  const rank=Math.max(...cuts.map(c=>c.priority)),c=cuts.filter(x=>x.priority===rank).sort((a,b)=>(b.q-a.q)*dir);
  return c[0].q;
 }
 const from=cut('a'),to=cut('b');
 return to>from?{a:face(from),b:face(to),from,to,length:to-from,side}:{a:A,b:B,from:0,to:L,length:L,side};
}
function partitionSideName(w,side){
 const dx=w.b[0]-w.a[0],dy=w.b[1]-w.a[1];
 if(Math.abs(dx)>=Math.abs(dy)*2)return dx*side>0?'Нижняя грань':'Верхняя грань';
 if(Math.abs(dy)>=Math.abs(dx)*2)return dy*side>0?'Левая грань':'Правая грань';
 return side>0?'Грань 1':'Грань 2';
}
function selectedPartitionSide(){return Number($('xface').value)===-1?-1:1;}
function showPartitionFace(w,side=1){
 $('xface').innerHTML=[1,-1].map(k=>'<option value="'+k+'">'+partitionSideName(w,k)+'</option>').join('');
 $('xface').value=String(side);
 $('xl').value=Math.round(partitionFaceSpan(w,side).length);
}
// If the edited endpoint lands on a through-wall or an outside boundary, it
// cannot slide along its own axis while retaining that fixed connection.
function fixedPartitionEnd(w,e){
 const p=w[e];
 return wallSnapCandidates(w).some(v=>{
  const dx=v.b[0]-v.a[0],dy=v.b[1]-v.a[1],ll=dx*dx+dy*dy;if(ll<1)return false;
  const t=((p[0]-v.a[0])*dx+(p[1]-v.a[1])*dy)/ll,dist=Math.abs((p[0]-v.a[0])*dy-(p[1]-v.a[1])*dx)/Math.sqrt(ll);
  if(dist>1||t<-.001||t>1.001)return false;
  if(v.outer!==undefined)return true;
  return Math.hypot(p[0]-v.a[0],p[1]-v.a[1])>1&&Math.hypot(p[0]-v.b[0],p[1]-v.b[1])>1;
 });
}

