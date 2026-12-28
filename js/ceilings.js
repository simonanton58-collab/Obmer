/* Polygon ceiling zones, exact horizontal areas, volume and vertical faces.
 * Coordinates are millimetres. A zone is a simple polygon, contained in one
 * finished room, with no overlapping interior with any other ceiling zone.
 * Horizontal strip decomposition handles concave polygons and holes. */
(function(root){
 'use strict';
 const eps=1e-7, sub=(a,b)=>a.map((v,i)=>v-b[i]), cross=(a,b)=>a[0]*b[1]-a[1]*b[0], dot=(a,b)=>a[0]*b[0]+a[1]*b[1], len=(a,b)=>Math.hypot(...sub(a,b)), mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t), clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const edges=p=>p.map((a,i)=>[a,p[(i+1)%p.length]]);
 const area=p=>p.reduce((s,a,i)=>s+cross(a,p[(i+1)%p.length]),0)/2;
 const point=p=>Array.isArray(p)&&p.length===2&&p.every(v=>Number.isFinite(v)&&Math.abs(v)<=1e7);
 function inside(p,ring){let yes=false;for(const[a,b] of edges(ring))if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])yes=!yes;return yes}
 function on(p,a,b){const u=sub(b,a),v=sub(p,a),l=len(a,b);return l>eps&&Math.abs(cross(u,v))/l<.001&&dot(u,v)>=-.001&&dot(u,v)<=l*l+.001}
 function hit(a,b,c,d){const u=sub(b,a),v=sub(d,c),w=sub(c,a),k=cross(u,v);return Math.abs(k)>eps?{t:cross(w,v)/k,u:cross(w,u)/k}:null}
 function cuts(a,b,E){const u=sub(b,a),ll=dot(u,u),ts=[0,1];if(ll<eps)return ts;
  for(const[c,d]of E){const h=hit(a,b,c,d);if(h&&h.t>=-eps&&h.t<=1+eps&&h.u>=-eps&&h.u<=1+eps)ts.push(clamp(h.t,0,1));else if(!h){for(const p of[c,d])if(on(p,a,b))ts.push(clamp(dot(sub(p,a),u)/ll,0,1))}}
  return [...new Set(ts.map(t=>Math.round(t*1e10)/1e10))].sort((a,b)=>a-b);
 }
 function split(a,b,E){const ts=cuts(a,b,E);return ts.slice(1).map((t,i)=>[mix(a,b,ts[i]),mix(a,b,t)]).filter(([a,b])=>len(a,b)>.001)}
 function validZone(z){if(!z||!Array.isArray(z.p)||z.p.length<3||z.p.length>24||!z.p.every(point)||!Number.isFinite(z.h)||z.h<100||z.h>20000||Math.abs(area(z.p))<10000)return false;
  const E=edges(z.p);for(let i=0;i<E.length;i++){const[a,b]=E[i];if(len(a,b)<1)return false;for(let j=i+2;j<E.length;j++){if(i===0&&j===E.length-1)continue;const[c,d]=E[j],h=hit(a,b,c,d);if(h&&h.t>=-eps&&h.t<=1+eps&&h.u>=-eps&&h.u<=1+eps||!h&&[on(a,c,d),on(b,c,d),on(c,a,b),on(d,a,b)].some(Boolean))return false}}
  return true;
 }
 const inRoom=(r,p)=>inside(p,r.outer)&&!r.holes.some(q=>inside(p,q));
 const roomEdges=r=>[r.outer,...r.holes].flatMap(edges);
 // Sweep horizontal bands between all vertex/intersection Y coordinates.
 // Each classified cell is a trapezoid (or triangle); no raster approximation.
 function cells(rings,classify){const E=rings.flatMap(edges),ys=rings.flat().map(p=>p[1]),out=[];
  for(let i=0;i<E.length;i++)for(let j=i+1;j<E.length;j++){const h=hit(...E[i],...E[j]);if(h&&h.t>eps&&h.t<1-eps&&h.u>eps&&h.u<1-eps)ys.push(mix(...E[i],h.t)[1])}
  ys.sort((a,b)=>a-b);const Y=ys.filter((v,i)=>!i||v-ys[i-1]>.0001);
  const xAt=([a,b],y)=>a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]);
  for(let i=1;i<Y.length;i++){const y0=Y[i-1],y1=Y[i],y=(y0+y1)/2;const X=E.filter(([a,b])=>(a[1]>y)!==(b[1]>y)).map(e=>({e,x:xAt(e,y)})).sort((a,b)=>a.x-b.x);
   for(let j=1;j<X.length;j++){const a=X[j-1],b=X[j];if(b.x-a.x<.0001)continue;const k=classify([(a.x+b.x)/2,y]);if(k===null||k===false||k===undefined)continue;
    const q=[[xAt(a.e,y0),y0],[xAt(b.e,y0),y0],[xAt(b.e,y1),y1],[xAt(a.e,y1),y1]].filter((p,i,A)=>!i||len(p,A[i-1])>.0001);if(q.length>2&&len(q[0],q[q.length-1])<.0001)q.pop();if(q.length>=3&&Math.abs(area(q))>.0001)out.push({q,k,area:Math.abs(area(q))})
   }
  }return out;
 }
 function coverage(r,z){return cells([r.outer,...r.holes,z.p],p=>inRoom(r,p)&&inside(p,z.p)).reduce((t,c)=>t+c.area,0)}
 function assign(rooms,zones){const groups=rooms.map(()=>[]);if(!Array.isArray(zones)||zones.length>24||zones.some(z=>!validZone(z)))return {error:'Некорректная геометрия зоны потолка',groups};
  for(let i=0;i<zones.length;i++){const z=zones[i],A=Math.abs(area(z.p));let target=-1;for(let j=0;j<rooms.length;j++){if(Math.abs(coverage(rooms[j],z)-A)<.1){target=j;break}}
   if(target<0)return {error:'Зона потолка выходит за границы одного помещения или пересекает колонну',groups};
   for(const v of groups[target]){const n=cells([z.p,v.p],p=>inside(p,z.p)&&inside(p,v.p)).reduce((t,c)=>t+c.area,0);if(n>.1)return {error:'Зоны потолка перекрываются',groups}}
   groups[target].push({...z,index:i,area:A/1e6});
  }return {groups,error:null};
 }
 function heightAt(r,p){return (r.ceilingZones||[]).find(z=>inside(p,z.p))?.h??r.height}
 function netEdge(a,b,h,openings){const L=len(a,b),u=sub(b,a).map(v=>v/L),spans=[];
  for(const o of openings){if(Math.abs(cross(sub(o.a,a),u))>.03||Math.abs(cross(sub(o.b,a),u))>.03)continue;const x=dot(sub(o.a,a),u),y=dot(sub(o.b,a),u),lo=Math.max(0,Math.min(x,y)),hi=Math.min(L,Math.max(x,y));if(hi>lo+.0001)spans.push({lo,hi,o})}
  const xs=[0,L,...spans.flatMap(v=>[v.lo,v.hi])].sort((a,b)=>a-b);let hole=0;
  for(let i=1;i<xs.length;i++){const l=xs[i-1],r=xs[i],m=(l+r)/2,ys=spans.filter(v=>v.lo<=m&&v.hi>=m).map(({o})=>[clamp(o.sill,0,h),clamp(o.sill+o.ht,0,h)]).filter(v=>v[1]>v[0]).sort((a,b)=>a[0]-b[0]);let end=0,covered=0;for(const [a,b]of ys){covered+=Math.max(0,b-Math.max(a,end));end=Math.max(end,b)}hole+=(r-l)*covered}
  return (L*h-hole)/1e6;
 }
 function apply(r,zones,openings=[]){const dz=zones.reduce((t,z)=>t+z.area*(z.h-r.height)/1000,0),zoneEdges=zones.flatMap(z=>edges(z.p)),boundary=roomEdges(r),R={...r,ceilingZones:zones},stepSegments=[],seen=new Set();let walls=r.walls,dropArea=0;
  for(const[a,b]of boundary)for(const[p,q]of split(a,b,zoneEdges)){const L=len(p,q),m=mix(p,q,.5),u=sub(q,p),insidePoint=[m[0]-u[1]/L*.01,m[1]+u[0]/L*.01],h=heightAt(R,insidePoint);if(h!==r.height)walls+=netEdge(p,q,h,openings)-netEdge(p,q,r.height,openings)}
  for(const[a,b]of zoneEdges)for(const[p,q]of split(a,b,boundary.concat(zoneEdges))){const k=[p,q].map(v=>v.map(n=>Math.round(n*100)).join(',')).sort().join(';');if(seen.has(k))continue;seen.add(k);const L=len(p,q),m=mix(p,q,.5),u=sub(q,p),n=[-u[1]/L*.01,u[0]/L*.01],l=m.map((v,i)=>v+n[i]),rr=m.map((v,i)=>v-n[i]);if(!inRoom(r,l)||!inRoom(r,rr))continue;const h1=heightAt(R,l),h2=heightAt(R,rr);if(h1!==h2){stepSegments.push({a:p,b:q,low:Math.min(h1,h2),high:Math.max(h1,h2)});dropArea+=L*Math.abs(h1-h2)/1e6}}
  const baseArea=Math.max(0,r.area-zones.reduce((t,z)=>t+z.area,0)),heights=[...(baseArea>.0000001?[r.height]:[]),...zones.map(z=>z.h)];return {...R,volume:r.volume+dz,walls,dropArea,ceilingArea:r.area,baseArea,minHeight:Math.min(...heights),maxHeight:Math.max(...heights),stepSegments};
 }
 function surfaces(r){return cells([r.outer,...r.holes,...(r.ceilingZones||[]).map(z=>z.p)],p=>inRoom(r,p)?heightAt(r,p):null).map(c=>({q:c.q,h:c.k,area:c.area}))}
 function heightNear(rooms,p){const r=rooms.find(r=>inRoom(r,p));return r?heightAt(r,p):0}
 const api={validZone,assign,apply,surfaces,heightAt,heightNear,inRoom,inside,area,cells,edges,split,netEdge};
 if(typeof module!=='undefined')module.exports=api;else root.OBMERCeilings=api;
})(typeof globalThis!=='undefined'?globalThis:this);
