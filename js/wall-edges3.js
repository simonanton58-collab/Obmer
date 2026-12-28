/* Architectural 3D feature edges, derived from the union of wall cross-sections.
   The renderer may still fill its existing prisms, but construction seams are
   not edges of the physical wall surface. Units: millimetres. */
(function(root){
 'use strict';
 const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1],cross=(a,b)=>a[0]*b[1]-a[1]*b[0],distance=(a,b)=>Math.hypot(...sub(a,b));
 const add=(a,u,t)=>a.map((v,i)=>v+u[i]*t);
 const key=p=>p.map(x=>Math.round(x*10)).join(':');
 // Return only the portions of A which are not covered by collinear edges of B.
 function difference(A,B){
  const out=[];
  for(const [a,b] of A){const L=distance(a,b);if(L<.5)continue;const u=sub(b,a).map(x=>x/L),intervals=[];
   for(const [p,q] of B){if(Math.abs(cross(sub(p,a),u))>.5||Math.abs(cross(sub(q,a),u))>.5)continue;
    const x=dot(sub(p,a),u),y=dot(sub(q,a),u),lo=Math.max(0,Math.min(x,y)),hi=Math.min(L,Math.max(x,y));if(hi-lo>.1)intervals.push([lo,hi]);}
   let cursor=0;for(const [lo,hi] of intervals.sort((x,y)=>x[0]-y[0])){if(lo>cursor+.5)out.push([add(a,u,cursor),add(a,u,lo)]);cursor=Math.max(cursor,hi)}
   if(L-cursor>.5)out.push([add(a,u,cursor),b]);
  }
  return out;
 }
 function corners(edges){
  const nodes=new Map();
  for(const [a,b] of edges){const L=distance(a,b);if(L<.5)continue;const u=sub(b,a).map(x=>x/L);
   for(const [p,v] of [[a,u],[b,u.map(x=>-x)]]){const k=key(p);if(!nodes.has(k))nodes.set(k,{p,dirs:[]});const d=nodes.get(k).dirs;if(!d.some(w=>dot(v,w)>.99999))d.push(v);}
  }
  // Internal subdivision vertices of a straight wall have exactly two
  // antiparallel boundary directions, so do not generate vertical edges.
  return [...nodes.values()].filter(n=>n.dirs.length!==2||dot(n.dirs[0],n.dirs[1])>-.99999).map(n=>n.p);
 }
 function build(prisms,union){
  const walls=prisms.filter(p=>p.z1>p.z0&&p.q.length>=3&&Math.abs(p.q.reduce((sum,a,i)=>sum+cross(a,p.q[(i+1)%p.q.length]),0))>.1);
  const levels=[...new Set(walls.flatMap(p=>[p.z0,p.z1]))].sort((a,b)=>a-b),bands=[],out=[],seen=new Set();
  function line(a,b,z0,z1){const p=[...a,z0],q=[...b,z1],id=[key(p),key(q)].sort().join('|');if(!seen.has(id)){seen.add(id);out.push([p,q])}}
  for(let i=1;i<levels.length;i++){const lo=levels[i-1],hi=levels[i],mid=(lo+hi)/2,edges=union(walls.filter(p=>p.z0<mid&&p.z1>mid).map(p=>p.q));bands.push(edges);
   for(const p of corners(edges))line(p,p,lo,hi);
  }
  // Physical horizontal edges occur only where the cross-section changes:
  // top/bottom of the wall, sill, lintel or a real height step.
  for(let i=0;i<levels.length;i++){const below=bands[i-1]||[],above=bands[i]||[],z=levels[i];for(const [a,b] of difference(below,above).concat(difference(above,below)))line(a,b,z,z)}
  return out;
 }
 const api={build,corners,difference};if(typeof module!=='undefined')module.exports=api;else root.OBMERWallEdges3=api;
})(typeof globalThis!=='undefined'?globalThis:this);
