
const $=id=>document.getElementById(id),c=$('c'),g=c.getContext('2d');
let s={p:[],closed:false,m:[]},hist=[],future=[],historyFuture=[],sel=-1,dsel=-1,dm=null,menu=false,xm=null,xs=-1,z=.06,ox=40,oy=40,armed=false;
try{const v=JSON.parse(localStorage.getItem('obmer-foreman'));if(OBMERCore.validDatabase({list:[{rooms:[{s:v}]}]}))s=v}catch(e){}
const scr=p=>[p[0]*z+ox,p[1]*z+oy];
const walls=()=>s.p.slice(0,s.closed?s.p.length:-1).map((a,i)=>[a,s.p[(i+1)%s.p.length],i]);
const len=(a,b)=>Math.round(Math.hypot(b[0]-a[0],b[1]-a[1]));
const norm=()=>{s.schema=2;s.ceilings=s.ceilings||[];s.services=s.services||[];s.layers=s.layers||{};s.locks=Array.isArray(s.locks)?s.locks.filter(OBMERLocks.valid):[];s.units='mm';s.meta=s.meta||{name:'',notes:''};s.d=Array.isArray(s.d)?s.d:[];s.o=s.o||[];s.h=s.h||2700;s.t=s.t??200;s.tw=s.tw||[];s.x=s.x||[];s.e=s.e||[];s.f=s.f||[];s.dimOffsets=s.dimOffsets||{};s.m=(s.m||[]).slice(0,walls().length).map((v,i)=>v===true?len(s.p[i],s.p[(i+1)%s.p.length]):v);s.d=s.d.filter(d=>Array.isArray(d)&&s.p[d[0]]&&s.p[d[1]]&&d[0]!==d[1]&&Number.isFinite(d[2]))};
function recordHistory(serial){historyFuture=future.slice();future=[];hist.push(serial);if(hist.length>100)hist.shift()}
const snapshot=()=>{ensureWallIds();recordHistory(JSON.stringify(s))};
function rollbackSnapshot(){const old=hist.pop();future=historyFuture.slice();return JSON.parse(old)}
let draftMode='auto',draftAngle=45,snapEnabled=true,draftAction=null,draftMarker=null;
function resetDraft(){tool20=null;draftAction=null;draftMarker=null;draftMode='auto';draftAngle=45;}

function fit(){const pts=s.p.concat((s.x||[]).flatMap(w=>[w.a,w.b]),acBasketRows().flatMap(r=>r.q));if(pts.length<2)return;const X=pts.map(p=>p[0]),Y=pts.map(p=>p[1]),x=Math.min(...X),y=Math.min(...Y),w=Math.max(...X)-x||1,h=Math.max(...Y)-y||1;
z=OBMERCore.fitScale(c.clientWidth,c.clientHeight,w,h);ox=(c.clientWidth-w*z)/2-x*z;oy=(c.clientHeight-h*z)/2-y*z}

