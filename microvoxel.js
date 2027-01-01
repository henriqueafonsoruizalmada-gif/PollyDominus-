// Microvoxels: cada bloco de 1 × 1 × 1 pode ser feito de até 27 cubos de lado 1/3, sempre alinhados à grade do mundo.
// A ocupação é uma máscara de 27 bits por bloco e por material, com índice x + 3*y + 9*z.
const MICRO=(()=>{
const P=1/3,FULL=(1<<27)-1;
const hs=(x,y,z)=>{let h=Math.imul(x|0,374761393)^Math.imul(z|0,668265263)^Math.imul((y|0)+91,1440662683);h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return(h>>>0)/4294967296};
const su=t=>t*t*(3-2*t),n3=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),u=su(x-i),v=su(y-j),w=su(z-k);let r=0;for(let c=0;c<8;c++)r+=hs(i+(c&1),j+(c>>1&1),k+(c>>2))*((c&1)?u:1-u)*((c>>1&1)?v:1-v)*((c>>2)?w:1-w);return r};
// distância (negativa por dentro) a um segmento que afina de r0 para r1
const seg=(x,y,z,s)=>{const[a,b,r0,r1]=s,d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=d[0]*d[0]+d[1]*d[1]+d[2]*d[2]||1;let t=((x-a[0])*d[0]+(y-a[1])*d[1]+(z-a[2])*d[2])/l;t=t<0?0:t>1?1:t;return Math.hypot(x-a[0]-d[0]*t,y-a[1]-d[1]*t,z-a[2]-d[2]*t)-(r0+(r1-r0)*t)};
const uniao=(x,y,z,L)=>{let m=9;for(const s of L)m=Math.min(m,seg(x,y,z,s));return m};
// união de elipsoides [x,y,z,raio,altura]; devolve a distância aproximada e a posição vertical dentro do grupo de folhas
const elip=(x,y,z,L)=>{let m=9,q=0;for(const b of L){const u=(x-b[0])/b[3],v=(y-b[1])/b[4],w=(z-b[2])/b[3],d=(Math.sqrt(u*u+v*v+w*w)-1)*Math.min(b[3],b[4]);if(d<m){m=d;q=v}}return[m,q]};
const sorte=s=>{let i=0;return(a=0,b=1)=>a+(b-a)*hs(s*131+7,++i*17,s+3)};
// folhas: borda escalonada com ruído de baixa amplitude, pequenas lacunas e dois tons
const folhas=(x,y,z,L,s,am=.55,lac=.16)=>{const[d,q]=elip(x,y,z,L);if(d>.6)return 0;const X=Math.round(x*3),Y=Math.round(y*3),Z=Math.round(z*3),n=(n3(x*1.5+s*7,y*1.5,z*1.5)-.5)*am*1.6+(hs(X+s*31,Y,Z)-.5)*.16;if(d+n>0)return 0;if(d+n>-.36&&hs(X,Y+s*53,Z)<lac)return 0;return q*.35+n3(x*.9+s,y*.9,z*.9+5)>.62?3:2};
// índice de paleta: 1 madeira, 2 e 3 folhas. Madeira sempre tem prioridade sobre folha
const copada=(H,R0,o)=>s=>{const r=sorte(s+o.k),k=[1.08,.86,.98,.76][s&3],R=R0*(.35+.65*k),dx=r(-.25,.25),dz=r(-.25,.25),topo=H*k,M=[[[0,-.4,0],[dx,o.t*k,dz],o.r,o.r*.70],[[dx,o.t*k,dz],[dx*.4,topo*.78,dz*.4],o.r*.66,.20]],F=[[dx*.4,topo*.80,dz*.4,R*.50,topo*.15],[0,topo*.67,0,R*.52,topo*.10]],a0=r(0,6.28),nr=o.raiz;
 for(let i=0;i<nr;i++){const a=a0+i*6.2832/nr+r(-.3,.3),l=r(.75,1.15)*o.lr;M.push([[Math.cos(a)*.15,r(.55,.95),Math.sin(a)*.15],[Math.cos(a)*l,-.15,Math.sin(a)*l],o.r*.55,.20])}
 const nb=o.nb;for(let i=0;i<nb;i++){const a=a0+.4+i*6.2832/nb+r(-.25,.25),l=R*r(.54,.67),y0=topo*r(.30,.44),y1=topo*(o.y1+(i&1?.17:0)+r(-.03,.05)),X=Math.cos(a)*l,Z=Math.sin(a)*l;M.push([[dx,y0,dz],[X*.62,(y0+y1)*.5,Z*.62],o.r*.50,.25],[[X*.62,(y0+y1)*.5,Z*.62],[X,y1,Z],.25,.17]);F.push([X,y1+.25,Z,R*r(.35,.45),topo*r(.10,.14)])}
 return(x,y,z)=>uniao(x,y,z,M)<0?1:y<o.y1*topo-1.6?0:folhas(x,y,z,F,s+o.k)};
// coníferas: saias de galhos em degraus, mais largas embaixo
const conifera=(H,R,y0,n,o={})=>s=>{const r=sorte(s+(o.k??40)),k=r(.90,1.12),T=H*k,M=[[[0,-.4,0],[0,T*.86,0],.42,.17]],a0=r(0,6.28);for(let i=0;i<4;i++){const a=a0+i*1.571+r(-.3,.3);M.push([[0,.5,0],[Math.cos(a)*.85,-.15,Math.sin(a)*.85],.24,.18])}
 return(x,y,z)=>{if(uniao(x,y,z,M)<0)return 1;if(y<y0||y>T)return 0;const q=(y-y0)/(T-y0),t=q*n,f=1-(t-Math.floor(t)),d=Math.hypot(x,z),X=Math.round(x*3),Y=Math.round(y*3),Z=Math.round(z*3),R_=R*Math.pow(1-q,.85)*(.46+.62*f)+.18+(hs(X+s*31,Y,Z)-.5)*.34+(n3(x*1.7+s,y*1.7,z*1.7)-.5)*.5;if(d>R_)return 0;if(d>R_-.34&&hs(X,Y+s*53,Z)<.10)return 0;return o.neve?(f<.30||hs(X,Y,Z+9)<.10?3:2):q*.5+n3(x,y,z+s)>.78?3:2}};
const palma=s=>{const r=sorte(s+90),H=r(5.0,6.4),a=r(0,6.28),b=r(.5,1.1),X=Math.cos(a)*b,Z=Math.sin(a)*b,M=[[[0,-.3,0],[X*.25,H*.5,Z*.25],.34,.27],[[X*.25,H*.5,Z*.25],[X,H,Z],.27,.22],[[0,.2,0],[0,-.2,0],.55,.5]],F=[],n=8,a0=r(0,6.28);for(let i=0;i<n;i++){const q=a0+i*6.2832/n,c=Math.cos(q),t=Math.sin(q),l=r(.9,1.1);F.push([[X,H+.15,Z],[X+c*1.25*l,H+.55,Z+t*1.25*l],.30,.30],[[X+c*1.25*l,H+.55,Z+t*1.25*l],[X+c*2.3*l,H-.35,Z+t*2.3*l],.28,.18])}return(x,y,z)=>uniao(x,y,z,M)<0?1:uniao(x,y,z,F)<0?(hs(Math.round(x*3),Math.round(y*3),Math.round(z*3)+s)>.55?3:2):0};
// carvalho convencional, só com blocos inteiros: serve de comparação na cena de teste
const classico=()=>(x,y,z)=>{const a=Math.abs(Math.round(x)),b=Math.floor(y),c=Math.abs(Math.round(z));if(!a&&!c&&b<5)return 1;if(b===3||b===4)return a<3&&c<3&&!(a===2&&c===2&&(b===4||x*z>0))?2:0;if(b===5)return a<2&&c<2&&!(a&&c&&x*z>0)?2:0;return b===6&&a+c<2?2:0};
// acácia: tronco inclinado e copa chata em camadas; cogumelo gigante: talo claro e chapéu vermelho com pintas
const sombrinha=s=>{const r=sorte(s+330),g=r(0,6.28),b=r(.9,1.5),X=Math.cos(g)*b,Z=Math.sin(g)*b,M=[[[0,-.3,0],[X*.5,2.4,Z*.5],.46,.36],[[X*.5,2.4,Z*.5],[X,5.2,Z],.36,.26],[[X*.4,2.2,Z*.4],[-X*1.1,4.3,-Z*1.1],.28,.22]],F=[[X,5.6,Z,3.1,.62],[X,6.15,Z,1.8,.5],[-X*1.1,4.65,-Z*1.1,1.9,.5]];return(x,y,z)=>uniao(x,y,z,M)<0?1:y<4?0:folhas(x,y,z,F,s+330,.34,.10)};
const chapelao=s=>{const r=sorte(s+360),H=r(3.6,5.4),R=r(2.0,2.7);return(x,y,z)=>{const d=Math.hypot(x,z);if(y<H&&d<.62-.05*y/H+(y<.5?.16:0))return 1;const u=d/R,v=(y-H)/1.75;if(v<-.12||u*u+v*v>1)return 0;if(v<.12&&u<.72)return v<0?1:0;return n3(x*1.05+s*5,y*1.05,z*1.05)>.66&&u*u+v*v>.62?3:2}};
const relva=s=>(x,y,z)=>{const X=Math.round(x*3),Z=Math.round(z*3);if(Math.hypot(X,Z)>2.5)return 0;const a=hs(X+s*17,7,Z);return a<.40&&y<.30+a*1.7?(y>.55?3:2):0};
const rocha=s=>{const r=sorte(s+150),R=r(.95,1.45),H=r(.85,1.25),L=[[0,.1,0,R,H],[r(-.6,.6),.05,r(-.6,.6),R*.72,H*.75]];return(x,y,z)=>{const[d]=elip(x,y,z,L),n=(n3(x*1.6+s*5,y*1.6,z*1.6)-.5)*.75;if(d+n>0)return 0;return y>.4&&n3(x*1.3+9,1,z*1.3+s)>.52&&elip(x,y+P,z,L)[0]+(n3(x*1.6+s*5,(y+P)*1.6,z*1.6)-.5)*.75>0?3:n3(x*1.1,y*1.1+s,z*1.1)>.56?2:1}};
const moita=s=>{const r=sorte(s+200),L=[[0,.45,0,r(.75,1.0),r(.55,.75)],[r(-.5,.5),.35,r(-.5,.5),.62,.5]];return(x,y,z)=>Math.hypot(x,z)<.2&&y<.4?1:folhas(x,y,z,L,s+200,.40,.12)};
const cacto=s=>{const r=sorte(s+250),H=r(2.0,3.0),h1=r(.8,1.2),h2=r(.6,1.0),M=[[[0,-.2,0],[0,H,0],.44,.40],[[0,h1,0],[.95,h1,0],.24,.24],[[.95,h1,0],[.95,h1+.75,0],.24,.24],[[0,h2,0],[-.95,h2,0],.24,.24],[[-.95,h2,0],[-.95,h2+.55,0],.24,.24]];return(x,y,z)=>y>H+.05&&y<H+.55&&Math.hypot(x,z)<.35?3:uniao(x,y,z,M)<0?(Math.round((x+z)*3)&1?2:1):0};
const tora=s=>{const r=sorte(s+300),l=r(1.1,1.5);return(x,y,z)=>Math.abs(x)<l&&Math.hypot(y-.42,z)<.50?(y>.75&&hs(Math.round(x*3),s,Math.round(z*3))<.4?2:1):0};
const hex=(s,m,g)=>[parseInt(s.slice(0,2),16),parseInt(s.slice(2,4),16),parseInt(s.slice(4,6),16),m,g];
// material: 80 + camada da textura do projeto (3 pedra, 0 grama, 6 casca, 9 folha). Grupo: 0 madeira, 1 folha, 2 pedra, 3 outros
const MD=c=>hex(c,86,0),FL=c=>hex(c,89,1);
// domínios: árvore queimada, copa carmesim, gigante da selva e árvore coberta de teias
const seca=s=>{const r=sorte(s+410),H=r(4.2,6.4),M=[[[0,-.3,0],[r(-.3,.3),H,r(-.3,.3)],.46,.14]];for(let i=0;i<5;i++){const a=r(0,6.28),y=H*r(.35,.8),l=r(1.0,2.0);M.push([[0,y,0],[Math.cos(a)*l,y+r(.5,1.3),Math.sin(a)*l],.22,.12])}return(x,y,z)=>uniao(x,y,z,M)<0?(hs(Math.round(x*3),Math.round(y*3)+s,Math.round(z*3))<.12?2:1):0};
const teada=s=>{const f=copada(7.4,3.7,{k:95,t:2.4,r:.58,raiz:5,lr:1.5,nb:6,y1:.56})(s);return(x,y,z)=>{const c=f(x,y,z);if(c)return c===3&&n3(x*1.1+s,y*1.1,z*1.1)>.60?4:c;if(y>1.1&&y<4.2&&Math.hypot(x,z)<2.6){const a=Math.atan2(z,x)*3+s;if(Math.abs(Math.sin(a))<.16&&hs(Math.round(x*3),Math.round(y*3),Math.round(z*3))<.5)return 4}return 0}};
const TIPOS={
 arvore:{n:4,cx:[5,11],f:copada(8.3,3.75,{k:0,t:3.1,r:.72,raiz:5,lr:1.6,nb:7,y1:.52}),pal:[MD('ab6c3c'),FL('5fae34'),FL('86cc44')]},
 cerejeira:{n:3,cx:[4,8],f:copada(6.3,3.6,{k:20,t:2.0,r:.52,raiz:4,lr:1.2,nb:6,y1:.60}),pal:[MD('6a4550'),FL('ea7fb4'),FL('ffb3d6')]},
 pinheiro:{n:2,cx:[3,10],f:conifera(8.8,2.5,1.25,5,{k:40}),pal:[MD('7a5236'),FL('2b9468'),FL('4cb86c')]},
 abeto:{n:3,cx:[3,11],f:conifera(9.4,2.2,1.2,7,{k:60}),pal:[MD('6a4630'),FL('27876a'),FL('46ad6c')]},
 nevado:{n:3,cx:[3,11],f:conifera(9.0,2.2,1.2,6,{k:60,neve:1}),pal:[MD('6a4630'),FL('3a9484'),hex('eef6fc',93,1)]},
 roxa:{n:2,cx:[4,8],f:copada(6.8,3.6,{k:70,t:2.2,r:.56,raiz:4,lr:1.2,nb:6,y1:.58}),pal:[MD('4a3a52'),FL('5a45b0'),FL('8a74dc')]},
 acacia:{n:2,cx:[5,8],f:sombrinha,pal:[MD('8a6a4c'),FL('8a8f2c'),FL('b4b03c')]},
 cogumelao:{n:3,cx:[3,8],f:chapelao,pal:[hex('eadfcb',93,0),hex('c62a2a',93,1),hex('fff4ee',93,1)]},
 palmeira:{n:2,cx:[4,8],f:palma,pal:[MD('b08850'),FL('3da044'),FL('7cc848')]},
 carvalho1:{n:1,cx:[2,7],f:classico,pal:[MD('ab6c3c'),FL('5fae34'),FL('86cc44')]},
 dourada:{n:3,cx:[5,11],f:copada(8.0,3.7,{k:170,t:3.0,r:.62,raiz:5,lr:1.5,nb:7,y1:.52}),pal:[MD('d8cdb8'),FL('dd9022'),FL('f8bd4a')]},
 alva:{n:2,cx:[3,11],f:conifera(9.2,2.1,1.3,6,{k:190}),pal:[MD('d8cdb8'),FL('e9dca8'),FL('fff6d8')]},
 capim:{n:4,cx:[1,1],f:relva,pal:[MD('b88a2c'),FL('e0ae3c'),FL('ffdf82')]},
 pedra:{n:4,cx:[2,2],f:rocha,pal:[hex('8b93a6',83,2),hex('a7aebd',83,2),hex('6fb046',80,2)]},
 queimada:{n:3,cx:[3,9],f:seca,pal:[MD('3a3036'),MD('5a4a4c'),MD('2a2228')]},
 carmesim:{n:2,cx:[4,8],f:copada(6.8,3.5,{k:110,t:2.4,r:.54,raiz:5,lr:1.4,nb:6,y1:.58}),pal:[MD('3e2c34'),FL('8e1830'),FL('c22c42')]},
 selva:{n:2,cx:[6,13],f:copada(10.4,4.3,{k:130,t:4.6,r:.86,raiz:6,lr:2.0,nb:7,y1:.60}),pal:[MD('7c5a38'),FL('1f8a3c'),FL('46b83e')]},
 teiosa:{n:2,cx:[5,9],f:teada,pal:[MD('3a2c48'),FL('43289a'),FL('6a46c8'),hex('e6e2f2',93,1)]},
 arbusto:{n:3,cx:[2,2],f:moita,pal:[MD('7a5236'),FL('5fb03c'),FL('8ed04c')]},
 cacto:{n:2,cx:[1,4],f:cacto,pal:[hex('3f9a55',2,3),hex('55b862',2,3),hex('ff7fb2',2,3)]},
 tronco:{n:2,cx:[2,1],f:tora,pal:[MD('8a5f3c'),hex('6fb046',80,3)]}};
// algoritmo de referência: para cada bloco candidato, testa o centro dos 27 pedaços e marca o bit na máscara do material
function mascaras(k,s=0){const D=TIPOS[k],[N,H]=D.cx,f=D.f(s),B=new Map();for(let bz=-N;bz<=N;bz++)for(let by=0;by<H;by++)for(let bx=-N;bx<=N;bx++){const m=D.pal.map(()=>0);let t=0;for(let z=0;z<3;z++)for(let y=0;y<3;y++)for(let x=0;x<3;x++){const c=f(bx-.5+(x+.5)*P,by+(y+.5)*P,bz-.5+(z+.5)*P);if(c){m[c-1]|=1<<x+3*y+9*z;t=1}}if(t)B.set(bx+','+by+','+bz,m)}return B}
// monta a grade contínua a partir das máscaras; o que não se liga ao chão (nem na diagonal) é retirado
function grade(k,s=0){const D=TIPOS[k],[N,H]=D.cx,n=(2*N+1)*3,ny=H*3,g=new Uint8Array(n*n*ny),B=mascaras(k,s);for(const[c,m]of B){const[bx,by,bz]=c.split(',').map(Number);m.forEach((v,i)=>{for(let b=0;b<27;b++)if(v>>b&1)g[(bx+N)*3+b%3+n*((bz+N)*3+(b/9|0)+n*(by*3+(b/3|0)%3))]=i+1})}
 const V={n:[n,ny,n],o:[-N-.5,0,-N-.5],p:P,g,pal:D.pal,micro:1};const L=VOXEL.ligado(V,g);for(let i=0;i<g.length;i++)if(!L[i])g[i]=0;return V}
// versão distante: junta f × f × f pedaços em um, mantendo o volume
function reduz(V,f){const[a,b,c]=V.n,n=[Math.ceil(a/f),Math.ceil(b/f),Math.ceil(c/f)],g=new Uint8Array(n[0]*n[1]*n[2]),q=new Int32Array(9);for(let y=0;y<n[1];y++)for(let z=0;z<n[2];z++)for(let x=0;x<n[0];x++){q.fill(0);let t=0;for(let j=0;j<f;j++)for(let k=0;k<f;k++)for(let i=0;i<f;i++){const X=x*f+i,Y=y*f+j,Z=z*f+k;if(X>=a||Y>=b||Z>=c)continue;const v=V.g[X+a*(Z+c*Y)];if(v){q[v]++;t++}}const mad=V.pal[0][4]===0&&q[1]>=f*f*.5&&y*f<b*.35;if(t<f*f*f*.36&&!mad)continue;let m=1;for(let i=2;i<9;i++)if(q[i]>q[m])m=i;g[x+n[0]*(z+n[2]*y)]=mad?1:m}return{n,o:V.o,p:V.p*f,g,pal:V.pal,micro:1}}
return{P,FULL,TIPOS,mascaras,grade,reduz}})();
