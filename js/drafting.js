/* OBMER drafting: pure geometry operations, in millimetres. Axes remain the
   canonical connection geometry; visible faces remain measurement references. */
(function(root){
 'use strict';
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1],cross=(a,b)=>a[0]*b[1]-a[1]*b[0],dist=(a,b)=>Math.hypot(...sub(a,b)),add=(a,u,k)=>[a[0]+u[0]*k,a[1]+u[1]*k],clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 function unit(a,b){const d=sub(b,a),l=Math.hypot(...d);return l>1e-8?d.map(v=>v/l):null}
 function direction(mode,angle=0){if(mode==='h')return [1,0];if(mode==='v')return [0,1];if(mode==='angle'||mode==='parallel'){const r=Number(angle)*Math.PI/180;return Number.isFinite(r)?[Math.cos(r),Math.sin(r)]:null}return null}
 function project(p,a,b){const u=unit(a,b);if(!u)return null;const length=dist(a,b),t=clamp(dot(sub(p,a),u),0,length),q=add(a,u,t);return {p:q,t,d:dist(p,q),length}}
 function constrain(p,a,u){return add(a,u,dot(sub(p,a),u))}
 // Prioritise actual endpoints and midpoint. A face tap uses its host axis
 // for a valid joint; a locked directional line only snaps where it intersects.
 function snap(p,segments,{limit=100,midLimit=60,start=null,dir=null}={}){
  const nodes=[],edges=[],onLine=q=>!dir||!start||Math.abs(cross(sub(q,start),dir))<.01;
  for(const v of segments){
   const u=unit(v.a,v.b);if(!u)continue;
   const L=dist(v.a,v.b),tolerance=limit+(v.t||0)/2;
   for(const [kind,q] of [['end',v.a],['end',v.b],['mid',add(v.a,u,L/2)]]){
    const d=dist(q,p),r=kind==='mid'?midLimit:Math.min(tolerance,Math.max(80,(v.t||0)/2+30));
    if(d<=r&&onLine(q))nodes.push({p:q.slice(),d,v,kind});
   }
   let hit=project(p,v.a,v.b);
   if(dir&&start){
    const den=cross(dir,u);
    if(Math.abs(den)>1e-8){
     const q=add(start,dir,cross(sub(v.a,start),u)/den),k=dot(sub(q,v.a),u);
     hit=k>=-.001&&k<=L+.001?{p:q,d:dist(p,q)}:null;
    }else if(!onLine(v.a))hit=null;
   }
   if(hit&&hit.d<=tolerance&&onLine(hit.p))edges.push({...hit,v,kind:'edge'});
  }
  nodes.sort((a,b)=>a.d-b.d);edges.sort((a,b)=>a.d-b.d);
  const n=nodes[0],e=edges[0];return n&&(!e||n.d<=e.d+(n.kind==='mid'?midLimit:limit))?n:e||null;
 }
 function point(raw,start,mode,angle,segments,{enabled=true,limit=100,midLimit=60,grid=100}={}){
  const dir=start?direction(mode,angle):null;
  const hit=enabled?snap(raw,segments,{limit,midLimit,start,dir}):null;
  if(hit)return hit;
  let p=raw.map(x=>Math.round(x/grid)*grid);
  if(start&&dir)p=constrain(p,start,dir);
  else if(start&&mode==='auto'){
   const [dx,dy]=sub(p,start);if(Math.abs(dy)<Math.abs(dx)*.2)p[1]=start[1];else if(Math.abs(dx)<Math.abs(dy)*.2)p[0]=start[0];
  }
  return {p,kind:dir?'direction':'grid'};
 }
 const clone=v=>JSON.parse(JSON.stringify(v));
 function split(w,offset){
  if(w.kind==='column')return {error:'Колонна не делится на стены.'};
  const L=dist(w.a,w.b),u=unit(w.a,w.b);if(!u||!Number.isFinite(offset)||offset<50||offset>L-50)return {error:'Отступ от каждого торца должен быть не меньше 50 мм.'};
  const items=w.o||[];if(items.some(([o,d])=>offset>o+.001&&offset<o+d-.001))return {error:'Нельзя разделить стену внутри дверного проёма.'};
  const p=add(w.a,u,offset),left={...clone(w),b:p.slice(),o:[]},right={...clone(w),a:p.slice(),o:[]};delete right.w;
  for(const [o,d,...rest] of items){if(o+d<=offset+.001)left.o.push([o,d,...rest]);else right.o.push([Math.max(0,o-offset),d,...rest])}
  if(w.services){left.services=[];right.services=[];for(const e of w.services){if(e.x<=offset)left.services.push({...e});else right.services.push({...e,x:e.x-offset})}}
  return {walls:[left,right]};
 }
 function merge(w,v){
  if(w.kind==='column'||v.kind==='column')return {error:'Колонна не объединяется со стеной.'};
  if(Math.abs(w.t-v.t)>.001)return {error:'Объединять можно стены одинаковой толщины.'};
  const a=unit(w.a,w.b),b=unit(v.a,v.b);if(!a||!b||Math.abs(cross(a,b))>1e-6)return {error:'Стены должны лежать на одной прямой.'};
  let ends=null;
  for(const e of ['a','b'])for(const f of ['a','b'])if(dist(w[e],v[f])<=.001){const o=w[e==='a'?'b':'a'],r=v[f==='a'?'b':'a'];if(dot(sub(o,w[e]),sub(r,v[f]))<0)ends=[o,r]}
  if(!ends)return {error:'Выберите соседнюю стену с общим торцом, без наложения.'};
  if(dot(sub(ends[1],ends[0]),a)<0)ends.reverse();
  const p=ends[0],q=ends[1],u=unit(p,q),L=dist(p,q),items=[];
  for(const x of [w,v]){const k=unit(x.a,x.b);for(const [off,wd,...rest] of x.o||[]){const c=dot(sub(add(x.a,k,off),p),u),d=dot(sub(add(x.a,k,off+wd),p),u);if(d<c){if(rest[1])rest[1]={...rest[1],hinge:-rest[1].hinge,side:-rest[1].side};if(rest[2]){const v=rest[2];rest[2]={...v,left:v.right,right:v.left,qLeft:v.qRight,qRight:v.qLeft};for(const k of Object.keys(rest[2]))if(rest[2][k]===undefined)delete rest[2][k]}}items.push([Math.max(0,Math.min(c,d)),wd,...rest])}}
  items.sort((a,b)=>a[0]-b[0]);if(items.some(([o,d],i)=>o+d>L+.001||(i&&o<items[i-1][0]+items[i-1][1]-.001)))return {error:'Объединение нарушит дверные проёмы.'};
  const out={...clone(w),a:p.slice(),b:q.slice(),o:items};if(w.services||v.services){out.services=[];for(const x of [w,v]){const k=unit(x.a,x.b);for(const e of x.services||[])out.services.push({...e,x:dot(sub(add(x.a,k,e.x),p),u),side:dot(k,u)<0?-e.side:e.side})}}delete out.w;return {wall:out};
 }
 const api={direction,project,snap,point,split,merge};if(typeof module!=='undefined')module.exports=api;else root.OBMERDraft=api;
})(typeof globalThis!=='undefined'?globalThis:this);

