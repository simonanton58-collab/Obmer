/* Photo location is stored in plan coordinates, independently of wall numbering. */
function linkedPhotos(){const id=P().rooms[db.j].id;return id?(P().photos||[]).map((f,i)=>({f,i})).filter(({f})=>f.link?.plan===id&&Array.isArray(f.link.p)&&f.link.p.every(Number.isFinite)&&Number.isFinite(f.link.angle)):[]}
function placePhotoLink(raw){
 const t=tool20,f=P().photos?.[t.index];if(!f){tool20=null;return draw()}
 if(!t.point){
  let nearest=null;for(const w of engineeringFaces()){const u=Math.max(0,Math.min(w.L,(raw[0]-w.a[0])*w.u[0]+(raw[1]-w.a[1])*w.u[1])),p=at(w.a,w.b,u),d=len(p,raw);if(d<=Math.min(250,18/z)&&(!nearest||d<nearest.d))nearest={d,p,w}}
  t.point=nearest?nearest.p:raw;t.wall=nearest?(nearest.w.location==='inner'?'Перегородка ':'Стена ')+(nearest.w.wall+1)+(nearest.w.location==='inner'?' · грань '+(nearest.w.side===1?1:2):''):'';
  return draw('Укажите направление съёмки вторым касанием.');
 }
 if(len(t.point,raw)<1)return draw('Укажите направление чуть дальше.');
 const r=P().rooms[db.j];r.id||=('plan-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10));
 f.link={plan:r.id,p:t.point.map(Math.round),angle:Math.atan2(raw[1]-t.point[1],raw[0]-t.point[0]),wall:t.wall};tool20=null;save();draw('Фото привязано к плану.'); 
}
function paintPhotoMarkers(){
 if(!layerOn('photos'))return;g.save();g.font='11px system-ui';g.textAlign='center';g.textBaseline='middle';
 for(const {f,i} of linkedPhotos()){const [x,y]=scr(f.link.p),a=f.link.angle;g.strokeStyle='#7254c7';g.fillStyle='#7254c7';g.lineWidth=2;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*25,y+Math.sin(a)*25);g.stroke();g.beginPath();g.moveTo(x+25*Math.cos(a),y+25*Math.sin(a));g.lineTo(x+16*Math.cos(a-.35),y+16*Math.sin(a-.35));g.lineTo(x+16*Math.cos(a+.35),y+16*Math.sin(a+.35));g.closePath();g.fill();g.beginPath();g.arc(x,y,10,0,Math.PI*2);g.fill();g.fillStyle='#fff';g.fillText(String(i+1),x,y)}
 if(tool20?.mode==='photo'&&tool20.point){const [x,y]=scr(tool20.point);g.strokeStyle='#7254c7';g.beginPath();g.arc(x,y,10,0,Math.PI*2);g.stroke()}g.restore()
}
function hitPhotoMarker(p){if(!layerOn('photos'))return false;const hit=linkedPhotos().find(({f})=>len(scr(f.link.p),p)<12);if(!hit)return false;photo(hit.i);return true}
