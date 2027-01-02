// Trabalhador em segundo plano: gera trechos do mundo e monta as malhas sem parar o jogo.
// Só cuida de trechos que ninguém alterou; os que têm mudanças do jogador ficam com a página.
importScripts('microvoxel.js','mundo.js');
const C=new Map(),pega=(a,b)=>{const k=a+','+b;let c=C.get(k);if(c){C.delete(k);C.set(k,c);return c}c=MUNDO.gerar(a,b);C.set(k,c);if(C.size>260)C.delete(C.keys().next().value);return c};
onmessage=({data:p})=>{try{
 if(p.t==='mapa'){for(let l=0;l<p.n;l+=16){const d=MUNDO.mapaLinhas(p.x0,p.z0,p.p,p.n,l,16);postMessage({...p,l,d},[d.buffer])}return}
 if(p.t==='g'){const c=pega(p.cx,p.cz),B=c.B.slice(),H=c.H.slice(),en=c.en.map(e=>e.arv?{...e,arv:true}:{...e});postMessage({t:'g',cx:p.cx,cz:p.cz,c:{cx:p.cx,cz:p.cz,B,H,en,hi:c.hi,F:c.F,l:c.l}},[B.buffer,H.buffer]);return}
 const m=MUNDO.malha(pega(p.cx,p.cz),(a,b)=>pega(p.cx+a,p.cz+b),p.k,p.dt);postMessage({...p,m},m?[...new Set([m.v.buffer,m.agua.buffer,m.fino.buffer,m.sub.buffer])]:[])}
 catch(e){postMessage({...p,erro:String(e)})}};
