/* OBMER room engine. Analytic planar arrangement of finished wall faces.
   Doorways are closed virtually for zone detection; their actual widths and
   heights are deducted from the adjoining finished faces. All geometry is mm. */
(function(root){
 'use strict';
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1],cross=(a,b)=>a[0]*b[1]-a[1]*b[0],
 len=(a,b)=>Math.hypot(...sub(a,b)),add=(a,u,k)=>[a[0]+u[0]*k,a[1]+u[1]*k],clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),
 area=p=>p.reduce((s,a,i)=>s+cross(a,p[(i+1)%p.length]),0)/2,edges=p=>p.map((a,i)=>[a,p[(i+1)%p.length]]),
 unit=(a,b)=>{const l=len(a,b);return l>1e-8?sub(b,a).map(v=>v/l):null},
 key=p=>p.map(v=>Math.round(v*10000)).join(','),
 box=p=>[Math.min(...p.map(v=>v[0])),Math.min(...p.map(v=>v[1])),Math.max(...p.map(v=>v[0])),Math.max(...p.map(v=>v[1]))];
 function inside(p,poly){let v=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[j],b=poly[i];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])v=!v}return v;}
 const contains=(room,p)=>inside(p,room.outer)&&!room.holes.some(h=>inside(p,h));
 function closest(p,a,b){const u=unit(a,b);return u?len(p,add(a,u,clamp(dot(sub(p,a),u),0,len(a,b)))):len(p,a)}
 function rectangle(w){const u=unit(w.a,w.b);if(!u)return null;const n=[-u[1],u[0]],t=w.t/2;return [add(w.a,n,t),add(w.b,n,t),add(w.b,n,-t),add(w.a,n,-t)]}
 function intersection(a,b,c,d){const u=sub(b,a),v=sub(d,c),r=sub(c,a),den=cross(u,v);return Math.abs(den)>1e-9?{t:cross(r,v)/den,k:cross(r,u)/den,p:add(a,u,cross(r,v)/den)}:null}
 // Same miter policy as the wall renderer, but door gaps remain virtual walls.
 function miters(walls){const out=[];for(let i=0;i<walls.length;i++)for(let j=i+1;j<walls.length;j++){const w=walls[i],v=walls[j];for(const e of ['a','b'])for(const f of ['a','b']){
  const p=w[e],q=v[f];if(len(p,q)>1)continue;const u=unit(p,w[e==='a'?'b':'a']),t=unit(q,v[f==='a'?'b':'a']);if(!u||!t)continue;const c=cross(u,t);if(Math.abs(c)<.05)continue;
  const s=Math.sign(c),P=add(p,[u[1]*s,-u[0]*s],w.t/2),Q=add(q,[-t[1]*s,t[0]*s],v.t/2),x=intersection(P,add(P,u,1),Q,add(Q,t,1));
  if(x&&len(x.p,p)<=Math.max(w.t,v.t)*3)out.push([p,P,x.p,Q]);
 }}return out}
 function cuts(a,b,c,d){const u=sub(b,a),v=sub(d,c),ll=dot(u,u),hit=intersection(a,b,c,d);if(!ll)return [];
  if(hit)return hit.t>=-1e-8&&hit.t<=1+1e-8&&hit.k>=-1e-8&&hit.k<=1+1e-8?[clamp(hit.t,0,1)]:[];
  if(Math.abs(cross(sub(c,a),u))/Math.sqrt(ll)>.0001||Math.abs(cross(sub(d,a),u))/Math.sqrt(ll)>.0001)return [];
  return [c,d].map(p=>dot(sub(p,a),u)/ll).filter(t=>t>0&&t<1);
 }
 function interiorSamples(room){
  const [x,y,X,Y]=box(room.outer),candidates=[],rings=[room.outer,...room.holes],all=rings.flatMap(edges);
  const push=p=>{if(contains(room,p)){const clearance=Math.min(...all.map(([a,b])=>closest(p,a,b)));if(clearance>.001)candidates.push({p,clearance})}};
  for(let i=0;i<9;i++)for(let j=0;j<9;j++)push([x+(X-x)*(i+.5)/9,y+(Y-y)*(j+.5)/9]);
  // Interior side of each boundary; also covers narrow/concave rooms.
  for(const [a,b] of all){const u=unit(a,b);if(!u)continue;const m=add(a,sub(b,a),.5);for(const d of [1,10,50,100,250])push(add(m,[-u[1],u[0]],d))}
  candidates.sort((a,b)=>b.clearance-a.clearance);const seed=candidates[0]?.p;if(!seed)return null;
  const grid=candidates.filter(c=>c.clearance>=Math.min(50,candidates[0].clearance/2));
  // Distributed samples aid one-to-one reassociation when walls move.
  const samples=[seed];for(const c of grid){if(samples.every(p=>len(p,c.p)>Math.max(1,Math.min(X-x,Y-y)/5)))samples.push(c.p);if(samples.length>=16)break}
  return {seed,samples,clearance:candidates[0].clearance};
 }
 function openings(plan){
  const out=[],h=plan.h||2700,P=plan.p;
  for(const o of plan.o||[]){const a=P[o.w],b=P[(o.w+1)%P.length],u=a&&b&&unit(a,b);if(!u)continue;const ht=o.ht??(o.t==='d'?2100:1400),sill=o.sill??(o.t==='d'?0:900);
   out.push({a:add(a,u,o.off),b:add(a,u,o.off+o.wd),ht,sill,door:o.t==='d'||sill===0});
  }
  for(const w of plan.x||[]){const u=unit(w.a,w.b);if(!u)continue;const n=[-u[1],u[0]];for(const [off,wd,ht=2100] of w.o||[])for(const side of [-1,1]){
   const a=add(w.a,n,side*w.t/2);out.push({a:add(a,u,off),b:add(a,u,off+wd),ht:Math.min(ht,h),sill:0,door:true});
  }}
  return out;
 }
 function overlap(a,b,o){const u=unit(a,b),L=len(a,b);if(!u||Math.abs(cross(sub(o.a,a),u))>.03||Math.abs(cross(sub(o.b,a),u))>.03)return null;
  const x=dot(sub(o.a,a),u),y=dot(sub(o.b,a),u),lo=Math.max(0,Math.min(x,y)),hi=Math.min(L,Math.max(x,y));return hi>lo+.0001?[lo,hi]:null;
 }
 function measures(room,h,holes){
  let perimeter=0,net=0,plinth=0;
  for(const [a,b] of [room.outer,...room.holes].flatMap(edges)){
   const L=len(a,b);perimeter+=L;let floorGap=0,openingArea=0;
   const spans=holes.map(o=>({o,r:overlap(a,b,o)})).filter(v=>v.r);
   const xs=[0,L,...spans.flatMap(v=>v.r)].sort((a,b)=>a-b);
   for(let i=1;i<xs.length;i++){const lo=xs[i-1],hi=xs[i],mid=(lo+hi)/2;if(hi<=lo)continue;
    const active=spans.filter(v=>mid>=v.r[0]&&mid<=v.r[1]).map(v=>v.o);
    if(active.some(o=>o.door))floorGap+=hi-lo;
    const ys=active.map(o=>[clamp(o.sill,0,h),clamp(o.sill+o.ht,0,h)]).filter(r=>r[1]>r[0]).sort((a,b)=>a[0]-b[0]);let covered=0,end=0;
    for(const y of ys){covered+=Math.max(0,y[1]-Math.max(y[0],end));end=Math.max(end,y[1])}openingArea+=(hi-lo)*covered;
   }
   net+=Math.max(0,L*h-openingArea);plinth+=Math.max(0,L-floorGap);
  }
  return {area:room.areaMM/1e6,perimeter:perimeter/1000,volume:room.areaMM*h/1e9,walls:net/1e6,plinth:plinth/1000};
 }
 function detect(plan){
  if(!plan.closed||!Array.isArray(plan.p)||plan.p.length<3)return {rooms:[],error:'Контур не замкнут'};
  const P=plan.p,W=plan.x||[];if(P.length+4*W.length>700)return {rooms:[],error:'Слишком сложный контур для автоматического расчёта'};const solids=W.map(rectangle).filter(Boolean).concat(miters(W)),polys=[P,...solids],all=polys.flatMap(edges).filter(([a,b])=>len(a,b)>.0001);
  // Bound complexity for mobile devices; don't freeze on a pathological import.
  if(all.length>700)return {rooms:[],error:'Слишком сложный контур для автоматического расчёта'};
  const free=p=>inside(p,P)&&!solids.some(q=>inside(p,q)),directed=new Map();
  for(const [a,b] of all){const u=unit(a,b),L=len(a,b),n=[-u[1],u[0]],ts=[0,1];for(const [c,d] of all)ts.push(...cuts(a,b,c,d));ts.sort((a,b)=>a-b);
   for(let i=1;i<ts.length;i++){const f=ts[i-1],t=ts[i];if((t-f)*L<.0002)continue;const p=add(a,u,f*L),q=add(a,u,t*L),m=add(a,u,(f+t)*L/2),epsilon=Math.min(.01,(t-f)*L/10);
    const left=free(add(m,n,epsilon)),right=free(add(m,n,-epsilon));if(left===right)continue;
    const A=left?p:q,B=left?q:p,ka=key(A),kb=key(B);if(ka!==kb)directed.set(ka+'>'+kb,{a:A,b:B,ka,kb});
   }
  }
  const graph=new Map();for(const e of directed.values()){if(!graph.has(e.ka))graph.set(e.ka,[]);graph.get(e.ka).push(e)}
  const used=new Set(),rings=[],id=e=>e.ka+'>'+e.kb,angle=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]),tau=Math.PI*2;
  for(const start of directed.values()){if(used.has(id(start)))continue;let e=start,ring=[],closed=false;
   for(let k=0;k<=directed.size;k++){
    if(used.has(id(e)))break;used.add(id(e));ring.push(e.a);if(e.kb===start.ka){closed=true;break}
    const back=angle(e.b,e.a),choices=(graph.get(e.kb)||[]).filter(v=>!used.has(id(v))).map(v=>({v,turn:(back-angle(v.a,v.b)+tau)%tau})).sort((a,b)=>a.turn-b.turn);
    if(!choices.length)break;e=choices[0].v;
   }
   if(!closed)return {rooms:[],error:'Не удалось точно замкнуть границы помещений'};
   if(ring.length>=3&&Math.abs(area(ring))>.01)rings.push(ring);
  }
  const rooms=rings.filter(p=>area(p)>0).map(p=>({outer:p,holes:[],areaMM:area(p)}));
  for(const hole of rings.filter(p=>area(p)<0)){
   const host=rooms.filter(r=>inside(hole[0],r.outer)).sort((a,b)=>a.areaMM-b.areaMM)[0];
   if(!host)return {rooms:[],error:'Не удалось определить вложенный контур'};
   host.holes.push(hole);host.areaMM+=area(hole);
  }
  for(const r of rooms){const sample=interiorSamples(r);if(!sample||r.areaMM<=0)return {rooms:[],error:'Граница помещения не определена'};Object.assign(r,sample)}
  rooms.sort((a,b)=>{const A=box(a.outer),B=box(b.outer);return Math.abs(A[1]-B[1])>1?A[1]-B[1]:A[0]-B[0]||a.seed[0]-b.seed[0]});
  return {rooms,error:null};
 }
 const palette=['#4285d4','#16a085','#b07bdf','#d69d34','#df7580','#549fba','#83a84e','#9568cb'];
 function decorate(geometry,plan){
  const list=Array.isArray(plan.roomData)?plan.roomData.filter(m=>m&&typeof m.name==='string'&&Array.isArray(m.seed)&&m.seed.length===2&&m.seed.every(Number.isFinite)):[],pairs=[],usedRooms=new Set(),usedMeta=new Set(),match=new Map();
  geometry.rooms.forEach((r,i)=>list.forEach((m,j)=>{const samples=Array.isArray(m.samples)?m.samples.filter(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)):[],count=samples.filter(p=>contains(r,p)).length,seed=contains(r,m.seed);if(seed||count)pairs.push({i,j,score:count+(seed?2:0)})}));
  pairs.sort((a,b)=>b.score-a.score||a.i-b.i||a.j-b.j);
  for(const p of pairs)if(!usedRooms.has(p.i)&&!usedMeta.has(p.j)){usedRooms.add(p.i);usedMeta.add(p.j);match.set(p.i,list[p.j])}
  const op=openings(plan);
  return geometry.rooms.map((r,i)=>{const m=match.get(i),h=Number.isFinite(m?.h)&&m.h>=100&&m.h<=20000?m.h:plan.h||2700;
   const color=palette.includes(m?.color)?m.color:palette[i%palette.length];
   return {...r,index:i,meta:m||null,name:m?.name||'Помещение '+(i+1),height:h,color,...measures(r,h,op)};
  });
 }
 function totals(rooms){const out={area:0,perimeter:0,volume:0,walls:0,plinth:0};for(const r of rooms)for(const k of Object.keys(out))out[k]+=r[k];return out}
 const api={detect,decorate,totals,contains,area,measures,openings,palette};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.OBMERRooms=api;
})(typeof globalThis!=='undefined'?globalThis:this);
