/* Explicit locks for measured geometry. Values refer to stable wall indices
   within a plan. Topology changes that would renumber these are blocked until
   the relevant constraints are released. No automatic rewriting of a lock. */
(function(root){
 'use strict';
 function valid(c){return !!c&&['outer','face','gap','offset'].includes(c.kind)&&Number.isInteger(c.i)&&c.i>=0&&Number.isFinite(c.value)&&c.value>0&&(c.kind!=='face'||[-1,1].includes(c.side))&&(c.kind!=='gap'||Number.isInteger(c.j)&&c.j>c.i)&&(c.kind!=='offset'||Number.isInteger(c.j)&&c.j>=0&&['a','b'].includes(c.end)&&['start','end'].includes(c.from))}
 const key=c=>[c.kind,c.i,c.kind==='face'?c.side:c.kind==='gap'?c.j:c.kind==='offset'?[c.j,c.end,c.from].join(':'):''].join(':');
 function conflict(list,measure,tolerance=1){return (list||[]).find(c=>{const v=measure(c);return !Number.isFinite(v)||Math.abs(v-c.value)>tolerance})||null}
 function toggle(list,c){if(!valid(c))return list||[];const a=list||[],id=key(c);return a.some(v=>key(v)===id)?a.filter(v=>key(v)!==id):a.concat(c)}
 function has(list,c){return !!c&&(list||[]).some(v=>key(v)===key(c))}
 const api={valid,key,conflict,toggle,has};if(typeof module!=='undefined')module.exports=api;else root.OBMERLocks=api;
})(typeof globalThis!=='undefined'?globalThis:this);
