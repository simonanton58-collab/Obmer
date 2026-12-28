/* True directional edge-to-edge clearances in plan millimetres. */
(function(root){
 'use strict';
 const edges=p=>p.map((a,i)=>[a,p[(i+1)%p.length]]);
 const eps=1e-6;
 function cut(a,b,k,t){
  const m=1-k,delta=b[m]-a[m];
  if(t<Math.min(a[m],b[m])-eps||t>Math.max(a[m],b[m])+eps)return [];
  if(Math.abs(delta)<eps)return [a[k],b[k]];
  return [a[k]+(b[k]-a[k])*(t-a[m])/delta];
 }
 function clearance(poly,segments,k,dir,center){
  const m=1-k,lo=Math.min(...poly.map(p=>p[m])),hi=Math.max(...poly.map(p=>p[m])),E=edges(poly);let best=null;
  for(const s of segments){const [a,b]=s.edge,left=Math.max(lo,Math.min(a[m],b[m])),right=Math.min(hi,Math.max(a[m],b[m]));if(right<left-eps)continue;
   const ts=[Math.max(left,Math.min(right,center[m])),(left+right)/2,left,right,...poly.map(p=>p[m]).filter(t=>t>=left&&t<=right)];
   for(const t of ts){const src=E.flatMap(([p,q])=>cut(p,q,k,t)),dst=cut(a,b,k,t);if(!src.length||!dst.length)continue;
    const start=dir>0?Math.max(...src):Math.min(...src);
    for(const end of dst){const distance=(end-start)*dir;if(distance<-eps)continue;const d=Math.max(0,distance),score=Math.abs(t-center[m]);if(best&&(d>best.distance+eps||Math.abs(d-best.distance)<=eps&&score>=best.score-eps))continue;
     const p=[0,0],q=[0,0];p[k]=start;q[k]=end;p[m]=q[m]=t;best={a:p,b:q,distance:d,score,target:s.name,targetKind:s.kind,axis:k,dir};
    }
   }
  }
  return best;
 }
 function gaps(poly,segments,center){return [0,1].flatMap(k=>[-1,1].map(dir=>clearance(poly,segments,k,dir,center)).filter(Boolean))}
 const api={edges,gaps,clearance};if(typeof module!=='undefined')module.exports=api;else root.OBMERFurnitureDims=api;
})(typeof globalThis!=='undefined'?globalThis:this);
