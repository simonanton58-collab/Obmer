/* Vector plan, physical page units and configurable print album. */
function printOptions(){
 show('<b>Обмерный альбом PDF</b><label>Формат<select id="paper"><option>A4</option><option>A3</option></select></label><label>Ориентация<select id="orientation"><option value="landscape">Альбомная</option><option value="portrait">Книжная</option></select></label><label>Масштаб<select id="printScale"><option value="0">Авто</option><option value="50">1:50</option><option value="100">1:100</option><option value="25">1:25</option></select></label><label><input id="printElev" type="checkbox" checked> Развёртки стен</label><label><input id="printEng" type="checkbox" checked> Электрика и сантехника</label><label><input id="printFurniture" type="checkbox" checked> Мебель и оборудование</label><label><input id="printPhotos" type="checkbox" checked> Фотофиксация</label><button id="printGo">Сформировать PDF</button>');
 $('printGo').onclick=()=>report({paper:$('paper').value,orientation:$('orientation').value,scale:+$('printScale').value,elev:$('printElev').checked,engineering:$('printEng').checked,furniture:$('printFurniture').checked,photos:$('printPhotos').checked});
}
function planPrintSvg(options){
 const parts=[],pts=[],nominal=options.scale||50,oldZ=z;z=4/nominal;
 const add=(...p)=>pts.push(...p),pt=p=>p.map(v=>Math.round(v*10)/10).join(','),line=(a,b,col='#343c43',w=1)=>{add(a,b);parts.push('<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" stroke="'+col+'" stroke-width="'+w*nominal*.22+'"/>')},
 poly=(q,fill,stroke='#343c43')=>{add(...q);parts.push('<polygon points="'+q.map(pt).join(' ')+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+nominal*.19+'"/>')},
 label=(p,t,col='#343c43',rot=0,size=2.5)=>{const a=size*nominal,txt=String(t);add([p[0]-txt.length*a*.35,p[1]-a],[p[0]+txt.length*a*.35,p[1]+a]);parts.push('<text x="'+p[0]+'" y="'+p[1]+'" transform="rotate('+rot+' '+p[0]+' '+p[1]+')" fill="'+col+'" font-size="'+a+'" text-anchor="middle" paint-order="stroke" stroke="white" stroke-width="'+a*.18+'">'+esc(txt)+'</text>')};
 try{
  for(const q of solids())poly(q,'#d9dce0','none');
  for(const [a,b] of union(solids()))line(a,b);
  for(const w of faces())if(!w.t)line(w.a,w.b);
  for(const o of s.o){const q=oseg(o);if(q&&o.t!=='d'){line(q[0],q[1],'#39799c',1.8);const w=faces()[o.w];if(w?.t)line(w.sh(q[0]),w.sh(q[1]),'#39799c')}}
  for(const {geom:d} of doorEntries()){line(d.pivot,d.tip);let prev=d.closed;for(let i=1;i<=16;i++){const p=d.point(d.angle*i/16);line(prev,p,'#65717c',.7);prev=p}}
  if(options.furniture!==false)for(const f of s.f||[]){poly(fpts(f),'#f1ede5','#807468');label([f.x,f.y],FURN[f.k]?.[0]||f.k,'#61574c',0,2)}
  for(const r of roomModel(s).rooms){const p=r.seed||r.center||r.centroid;if(Array.isArray(p))label(p,r.name+' · '+r.area.toFixed(2)+' м²','#46525f')}
  for(const c of s.ceilings||[]){poly(c.p,'none','#b58c40');label(c.p[0],'H '+c.h,'#9b731b')}
  for(const d of [...allDimensionDefs(),...(options.engineering!==false?engineeringDims():[])]){const q=dimLayout(d),dx=q.b[0]-q.a[0],dy=q.b[1]-q.a[1],l=Math.hypot(dx,dy)||1,n=[-dy/l*nominal,dx/l*nominal];line(q.ea,q.a,'#727a82',.6);line(q.eb,q.b,'#727a82',.6);line(q.a,q.b,'#727a82',.7);for(const p of [q.a,q.b])line([p[0]-n[0],p[1]-n[1]],[p[0]+n[0],p[1]+n[1]],'#727a82',.8);let a=Math.atan2(dy,dx)*180/Math.PI;if(a>90)a-=180;if(a< -90)a+=180;label(q.mid,d.value,'#333',a,2.4)}
  if(options.engineering!==false)for(const rows of serviceGroups(engineeringRows(s))){const r=rows[0],p=r.p,spec=serviceSpec(r),c=spec[2]==='electrical'?'#a06b00':'#247fa9',h=nominal*1.5;add([p[0]-h,p[1]-h],[p[0]+h,p[1]+h]);parts.push(spec[2]==='plumbing'?'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+h+'" fill="white" stroke="'+c+'" stroke-width="'+nominal*.2+'"/>':'<rect x="'+(p[0]-h)+'" y="'+(p[1]-h)+'" width="'+2*h+'" height="'+2*h+'" fill="white" stroke="'+c+'" stroke-width="'+nominal*.2+'"/>');label([p[0],p[1]+h*.45],spec[1]+(rows.length>1?'×'+rows.length:''),c,0,1.8)}
  if(options.engineering!==false)for(const r of s.routes||[]){for(let i=1;i<r.p.length;i++)line(r.p[i-1],r.p[i],routeTypes[r.kind]?.[1]||'#888',1.8);if(r.p.length)label(r.p[0],routeName21(r)+' '+(routeLength21(r)/1000).toFixed(2)+' м',routeTypes[r.kind]?.[1]||'#888',0,2)}
  for(const [a,b,i] of walls())label([(a[0]+b[0])/2,(a[1]+b[1])/2],wallCode(i),'#35465b',0,2.4);
  for(const [i,w] of s.x.entries())if(w.kind!=='column')label([(w.a[0]+w.b[0])/2,(w.a[1]+w.b[1])/2],wallCode(i,true),'#35465b',0,2.4);
 }finally{z=oldZ}
 if(!pts.length)return '<p>План пуст.</p>';
 const X=pts.map(p=>p[0]),Y=pts.map(p=>p[1]),pad=nominal*3,x=Math.min(...X)-pad,y=Math.min(...Y)-pad,w=Math.max(...X)-x+pad,h=Math.max(...Y)-y+pad;
 const a=options.paper==='A3'?[297,420]:[210,297],land=options.orientation==='landscape',pw=(land?a[1]:a[0])-28,ph=(land?a[0]:a[1])-48;
 const fit=Math.max(w/pw,h/ph),scale=options.scale&&options.scale>=fit?options.scale:Math.max(1,Math.ceil(fit/5)*5);
 return '<p>Масштаб 1:'+scale+(options.scale&&scale!==options.scale?' (авто: исходный не помещается)':'')+' · печать 100 %</p><svg class="print-plan" xmlns="http://www.w3.org/2000/svg" viewBox="'+[x,y,w,h].join(' ')+'" style="width:'+(w/scale)+'mm;height:'+(h/scale)+'mm;max-height:none;max-width:none" font-family="Arial,sans-serif">'+parts.join('')+'</svg>';
}
