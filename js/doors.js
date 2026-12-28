/* Door swing and clearance geometry in millimetres. Positive side = left normal
 * of the directed wall in plan coordinates. The opening remains unchanged. */
(function(root){
 'use strict';
 const sub=(a,b)=>a.map((v,i)=>v-b[i]),add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k),dot=(a,b)=>a[0]*b[0]+a[1]*b[1],cross=(a,b)=>a[0]*b[1]-a[1]*b[0],dist=(a,b)=>Math.hypot(...sub(a,b));
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 function settings(raw,width,side=1){
  const max=Math.max(1,width),leaf=Number.isFinite(raw?.leaf)&&raw.leaf>0?clamp(raw.leaf,1,max):Math.max(1,width-100);
  return {hinge:raw?.hinge===-1?-1:1,side:raw?.side===-1?-1:raw?.side===1?1:side,angle:Number.isFinite(raw?.angle)?clamp(raw.angle,0,180):90,leaf,clearance:raw?.clearance===true};
 }
 function swing(a,b,off,width,raw,positiveDepth=0,negativeDepth=0,defaultSide=1){
  const L=dist(a,b);if(!(L>0&&width>0))return null;
  const cfg=settings(raw,width,defaultSide),u=sub(b,a).map(v=>v/L),n=[-u[1],u[0]],v=u.map(x=>x*cfg.hinge),w=n.map(x=>x*cfg.side);
  const inset=(width-cfg.leaf)/2,depth=cfg.side===1?positiveDepth:-negativeDepth;
  const pivot=add(add(a,u,off+(cfg.hinge===1?inset:width-inset)),n,depth);
  const angle=cfg.angle*Math.PI/180,point=t=>add(add(pivot,v,Math.cos(t)*cfg.leaf),w,Math.sin(t)*cfg.leaf);
  return {cfg,pivot,closed:point(0),tip:point(angle),start:v,end:add(v.map(x=>x*Math.cos(angle)),w,Math.sin(angle)),sign:cfg.hinge*cfg.side,angle,point};
 }
 function nearestSegment(p,a,b){
  const v=sub(b,a),d=dot(v,v),t=d?clamp(dot(sub(p,a),v)/d,0,1):0;return add(a,v,t);
 }
 function contains(p,poly){
  let inside=false;
  for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];if(dist(p,nearestSegment(p,a,b))<1e-6)return true;if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])inside=!inside}
  return inside;
 }
 function nearest(p,poly){
  if(!poly.length)return null;
  if(poly.length>=3&&contains(p,poly))return {p,d:0};
  let best=null;poly.forEach((a,i)=>{const q=nearestSegment(p,a,poly[(i+1)%poly.length]),d=dist(p,q);if(!best||d<best.d)best={p:q,d}});return best;
 }
 function clip(poly,f){
  const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],x=f(a),y=f(b);if(x>=-1e-7)out.push(a);if((x>0&&y<0)||(x<0&&y>0))out.push(add(a,sub(b,a),x/(x-y)))}return out;
 }
 function collision(g,poly){
  // Exact angular clipping of convex wall/furniture footprints then radial test.
  // Ignore contact at the calculated boundary (1 mm tolerance).
  if(g.angle<1e-8){const a=g.pivot,b=g.closed,v=g.start,n=[-v[1],v[0]];const q=clip(clip(poly,p=>dot(sub(p,a),n)),p=>-dot(sub(p,a),n));return q.some(p=>dot(sub(p,a),v)>1&&dot(sub(p,b),v)<-1)}
  const p=g.pivot,sg=g.sign;
  const q=clip(clip(poly,x=>sg*cross(g.start,sub(x,p))),x=>-sg*cross(g.end,sub(x,p)));
  const hit=nearest(p,q);return !!hit&&hit.d<g.cfg.leaf-1;
 }
 function inspect(g,obstacles){
  let closest=null;const hits=[];
  for(const item of obstacles){if(collision(g,item.poly))hits.push(item);const q=nearest(g.tip,item.poly);if(q&&(!closest||q.d<closest.d))closest={...q,item}}
  return {hits,closest};
 }
 const api={settings,swing,nearest,collision,inspect};if(typeof module!=='undefined')module.exports=api;else root.OBMERDoors=api;
})(typeof globalThis!=='undefined'?globalThis:this);
