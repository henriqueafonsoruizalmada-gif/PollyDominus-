// Bichos: os do bosque (macaquinhos, cobras, borboletas, abelhas, joaninhas) e os que nascem dos ovos.
const criarFauna=(()=>{
const {NIVEL,PISO,LADO,BOS,topo,fundo,arvores,COL,nivel}=MUNDO,margem=(x,z)=>({d:MUNDO.margem(x,z)});
const TAU=Math.PI*2,R=Math.random,ent=(a,b)=>a+R()*(b-a),lim=(a,b,x)=>x<a?a:x>b?b:x,mis=(a,b,t)=>a+(b-a)*t,ang=d=>((d+Math.PI)%TAU+TAU)%TAU-Math.PI;
const LARG=63,B=[];let chaoG=topo;
const novo=(sp,o)=>{const b={sp,x:0,y:0,z:0,yaw:R()*TAU,s:1,v:0,fase:R()*TAU,t:ent(0,4),est:'parado',cor:[1,1,1],g:new Float32Array(MOD[sp].o.length*3),py:0,dt:.016,...o};B.push(b);return b};
const perto=MUNDO.pertoArv;
const pisavel=(x,z,m)=>Math.abs(x)<LADO-4&&Math.abs(z)<LADO-4&&MUNDO.margem(x,z)>m;
const lugar=(x,z,r,m)=>{for(let i=0;i<30;i++){const a=x+ent(-r,r),b=z+ent(-r,r);if(pisavel(a,b,m))return[a,b]}return[x,z]};
// o mundo começa vazio: animais só nascem dos ovos
function virar(b,yaw,dt,k){const d=ang(yaw-b.yaw);b.yaw+=lim(-k*dt,k*dt,d);return Math.abs(d)}

function andar(b,dt,vel,giro,raio){
 const dx=b.a[0]-b.x,dz=b.a[1]-b.z,D=Math.hypot(dx,dz);let yaw=Math.atan2(dx,dz);
 perto(b.x,b.z,t=>{const X=b.x-t.x,Z=b.z-t.z,d=Math.hypot(X,Z),m=(COL[t.t][0])*t.s+raio*.6;if(d<m+1.6&&t!==b.arv){const f=Math.sin(b.yaw)*-X+Math.cos(b.yaw)*-Z;if(f>0){const l=ang(Math.atan2(-X,-Z)-b.yaw);yaw=b.yaw+(l>0?-1:1)*1.2*(1-Math.max(0,d-m)/1.6)}if(d<m&&d>.01){b.x+=X/d*(m-d);b.z+=Z/d*(m-d)}}});
 const e=virar(b,yaw,dt,giro);b.v+=(vel*Math.max(.15,1-e*.7)-b.v)*(1-Math.exp(-dt*3));
 const nx=b.x+Math.sin(b.yaw)*b.v*dt,nz=b.z+Math.cos(b.yaw)*b.v*dt,fx=nx+Math.sin(b.yaw)*raio,fz=nz+Math.cos(b.yaw)*raio;
 if(pisavel(fx,fz,b.anf?-7:.5)&&chaoG(fx,fz,b.y)-b.y<1.3){b.x=nx;b.z=nz}else{b.a=lugar(b.casa[0],b.casa[1],8,2);b.v*=.5;b.yaw+=dt*giro}
 return D}
const assenta=(b,chao,dt,k=8)=>{let y=chao(b.x,b.z,b.y);if(b.anf)y=Math.max(y,MUNDO.margem(b.x,b.z)<0?nivel(b.x,b.z)-.42*b.s:0);b.y+=(y-b.y)*(1-Math.exp(-dt*k))};
const p3=(b,i,x,y=0,z=0)=>{b.g[i*3]=x;b.g[i*3+1]=y;b.g[i*3+2]=z};
// patas em diagonal; a frequência acompanha a velocidade para o pé não deslizar
function patas(b,i,A,flex,perna,ord=[0,.5,.75,.25]){const f=b.v/(4*Math.sin(Math.max(.05,A))*perna*b.s);b.fase=(b.fase+f*TAU*b.dt)%TAU;const w=lim(0,1,b.v/.35);
 for(let k=0;k<4;k++){const p=b.fase+ord[k]*TAU,tr=k>1,c=Math.max(0,Math.cos(p));p3(b,i+k,-Math.sin(p)*A*w-(tr?-1:1)*c*flex*.35*w);p3(b,i+4+k,(tr?1:1)*c*flex*w*(tr?.9:1.1))}return w}


// perna, passo, corrida, raio do corpo, pasta?, abaixa a cabeça, predador?, anfíbio?
const Q={vaca:[.88,.9,5,1.2,1,.80],porco:[.40,.8,4.5,.6,1,.40],ovelha:[.62,.75,4,.5,1,.95],girafa:[2.1,1.3,8,1.4,1,.55],rino:[.95,1,8,1.5,1,.45],onca:[.56,1.3,10,.7,0,.25,1],tigre:[.74,1.4,11,.9,0,.25,1],leao:[.76,1.4,11,.9,0,.25,1],urso:[.78,1.1,8,1.1,0,.5,1],crocodilo:[.34,.6,3,1.3,0,.0,0,1]};
const presa=b=>Q[b.sp]?.[4]&&b.sp!=='rino'&&b.sp!=='girafa';
function quad(b,dt,t,J,chao){const q=Q[b.sp];b.anf=q[7];b.t-=dt;const dj=Math.hypot(J.x-b.x,J.z-b.z);
 if(b.medo){b.medo-=dt;if(b.medo<=0)b.medo=0}
 if(!q[6]&&!q[7]&&b.est!=='foge'&&(b.medo||dj<4+q[3]&&J.vel>5)){b.est='foge';b.t=ent(2,4);const a=Math.atan2(b.x-(b.mx??J.x),b.z-(b.mz??J.z))+ent(-.5,.5);b.a=[b.x+Math.sin(a)*18,b.z+Math.cos(a)*18];b.mx=b.mz=undefined}
 if(b.t<0){const r=R();b.est=r<.42?'anda':r<.85?(q[4]?'pasta':'olha'):'parado';b.t=b.est==='anda'?ent(4,9):ent(4,10);if(b.est==='anda')b.a=lugar(b.casa[0],b.casa[1],16,b.anf?-6:1.5);
  if(q[6]&&r<.35){let m=26,al=null;for(const o of B)if(presa(o)){const d=Math.hypot(o.x-b.x,o.z-b.z);if(d<m){m=d;al=o}}if(al){b.est='caca';b.al=al;b.t=ent(4,7)}}}
 if(b.est==='caca'){const o=b.al;b.a=[o.x,o.z];if(andar(b,dt,q[2],4,q[3])<1.6+q[3]||!B.includes(o)){b.est='olha';b.t=4}o.medo=1;o.mx=b.x;o.mz=b.z}
 else if(b.est==='foge')andar(b,dt,q[2],4,q[3]*b.s);else if(b.est==='anda'){if(andar(b,dt,q[1],1.5,q[3]*b.s)<1)b.t=0}else b.v*=Math.exp(-dt*4);
 assenta(b,chao,dt);const c=b.v>q[1]*2;b.pas=mis(b.pas??0,b.est==='pasta'?1:0,1-Math.exp(-dt*2.2));const w=patas(b,2,c?.62:.36,b.anf?.4:.75,q[0],c?[0,.08,.5,.58]:undefined);b.py=c?Math.abs(Math.sin(b.fase))*.12:0;const k=t*.6+b.s*30;
 p3(b,0,c?Math.sin(b.fase)*.10:0,b.anf?Math.sin(b.fase)*.10*w:0);p3(b,1,b.pas*(q[5]+.05*Math.sin(t*6+b.s*9))-.05*Math.sin(b.fase*2)*w,(1-b.pas)*.40*Math.sin(k)*(1-w*.7));
 if(b.anf){for(let i=0;i<3;i++)p3(b,10+i,0,Math.sin(b.fase-i*.9)*.22*w+Math.sin(t*.7-i)*.06);if(chao(b.x,b.z,b.y)<nivel(b.x,b.z)-1)b.est!=='anda'&&b.t>3&&(b.t=1)}else p3(b,10,c?-.7:.10*Math.sin(t*1.7+b.s),0,.35*Math.sin(t*(1.6+Math.sin(t*.3)))*(1-w*.5))}
const aneis=[];const anel=(x,z)=>{aneis.push([x,z,0]);if(aneis.length>6)aneis.shift()};
// alto-mar: escolhe destinos com fundo bastante e nunca encalha
function mar(b,dt,J,need,vel,giro,frente){const f0=fundo(b.x,b.z);b.t-=dt;const alvo=()=>{for(let i=0;i<40;i++){const x=lim(-LADO+30,LADO-30,b.x+ent(-90,90)),z=b.z+ent(-90,90),f=fundo(x,z);if(f!==null&&NIVEL-f>need*1.3){b.a=[x,ent(Math.max(f+need*.7,NIVEL-need*.35-13),NIVEL-need*.35),z];return}}b.a=[b.x*1.4,NIVEL-need,b.z*1.4]};
 if(!b.a||b.t<0||Math.hypot(b.a[0]-b.x,b.a[2]-b.z)<frente){alvo();b.t=ent(14,30);if(b.sp==='baleia'&&R()<.6)b.a[1]=NIVEL-.9;b.vv=vel*ent(.7,1.2)}
 const dx=b.a[0]-b.x,dz=b.a[2]-b.z,y0=b.yaw;virar(b,Math.atan2(dx,dz),dt,giro);b.gir=mis(b.gir??0,ang(b.yaw-y0)/Math.max(dt,.004),1-Math.exp(-dt*2));b.v+=(b.vv-b.v)*(1-Math.exp(-dt));
 const nx=b.x+Math.sin(b.yaw)*b.v*dt,nz=b.z+Math.cos(b.yaw)*b.v*dt,ff=fundo(nx+Math.sin(b.yaw)*frente,nz+Math.cos(b.yaw)*frente);if(ff!==null&&NIVEL-ff>need*.9&&Math.abs(nx)<LADO-20){b.x=nx;b.z=nz}else{b.yaw+=giro*dt*1.5;b.t=Math.min(b.t,.5)}
 const s=lim(-.35,.35,(b.a[1]-b.y)*.12);b.sob=mis(b.sob??0,s,1-Math.exp(-dt));b.y=lim((f0??PISO-need)+need*.45,NIVEL-(b.sp==='baleia'?.7:.25)*b.s,b.y+b.sob*b.v*dt)}
function empurra(){}
const VIDA={
elefante(b,dt,t,J,chao){
 b.t-=dt;if(b.t<0){const r=R();b.est=r<.42?'anda':r<.62?'bebe':r<.8?'trombeta':'parado';b.t=b.est==='anda'?ent(9,18):b.est==='trombeta'?3.6:ent(5,10);
  if(b.est==='anda')b.a=lugar(b.casa[0],b.casa[1],15,3.5);
  if(b.est==='bebe'){let m=null;for(let i=0;i<36;i++){const a=i/36*TAU,x=b.x+Math.cos(a)*14,z=b.z+Math.sin(a)*14,d=margem(x,z).d;if(m===null||d<m[2])m=[x,z,d]}if(m[2]<0){b.a=[m[0],m[1]];b.t=22}else b.est='parado'}}
 let bebe=0;if(b.est==='anda'){if(andar(b,dt,.95,.55,1.5*b.s)<1.5)b.est='parado'}
 else if(b.est==='bebe'){const fx=b.x+Math.sin(b.yaw)*2.7*b.s,fz=b.z+Math.cos(b.yaw)*2.7*b.s;if(margem(fx,fz).d<-.3||b.chegou){b.chegou=1;b.v*=Math.exp(-dt*4);bebe=1}else{const dx=b.a[0]-b.x,dz=b.a[1]-b.z;virar(b,Math.atan2(dx,dz),dt,.6);b.v+=(.8-b.v)*dt*2;const nx=b.x+Math.sin(b.yaw)*b.v*dt,nz=b.z+Math.cos(b.yaw)*b.v*dt;if(margem(nx+Math.sin(b.yaw)*.9*b.s,nz+Math.cos(b.yaw)*.9*b.s).d>.25){b.x=nx;b.z=nz}else{b.chegou=1}}if(b.t<.1){b.chegou=0;b.a=[...b.casa];b.est='anda';b.t=12}}
 else b.v*=Math.exp(-dt*2.5);
 assenta(b,chao,dt,5);b.beb=mis(b.beb??0,bebe,1-Math.exp(-dt*1.6));const tr=b.est==='trombeta'?Math.sin(lim(0,1,(3.6-b.t)/3.6)*Math.PI):0;b.tro=mis(b.tro??0,tr,1-Math.exp(-dt*4));
 const w=patas(b,8,.30,.5,1.5,[0,.5,.75,.25]),q=b.beb*(.5+.5*Math.sin(t*.9+b.s*9)),T=b.tro,s=Math.sin(t*.8+b.s*20),s2=Math.sin(t*.8+b.s*20-1);b.py=Math.abs(Math.sin(b.fase))*.03*w;
 p3(b,0,b.beb*.05,0,Math.sin(b.fase)*.02*w);p3(b,1,.04*Math.sin(b.fase*2)*w+b.beb*.30-T*.35,s*.07*(1-T));
 const beber=(a,c)=>mis(a,c,q*0);p3(b,2,.05+s*.04+b.beb*mis(.05,.15,q)-T*1.0,s*.05);p3(b,3,.03+s2*.06+b.beb*mis(.05,.75,q)-T*.75,s2*.08);p3(b,4,-.02+s2*.06+b.beb*mis(-.05,.9,q)-T*.35,s2*.1);p3(b,5,-.05+b.beb*mis(-.1,.8,q)+T*.35,0);
 const o=.16+.16*Math.sin(t*1.7+b.s*7)+T*.5;p3(b,6,0,-o,0);p3(b,7,0,o,0);p3(b,16,.12*Math.sin(t*2.1),0,.35*Math.sin(t*1.3+b.s))},
macaco(b,dt,t,J,chao){
 b.t-=dt;const a=b.arv,gx=Math.cos(a.r),gz=-Math.sin(a.r),H=2.86*a.s,troca=()=>{const L=[];perto(b.x,b.z,q=>{if(q.t==='arvore'&&q!==a)L.push(q)});if(L.length&&R()<.6)b.arv=L[R()*L.length|0]};
 let sentado=0,sobe=0;b.pit??=0;
 if(b.est==='galho'){const q=b.ga??(b.ga=ent(.9,1.6));b.x=a.x+gx*q*a.s;b.z=a.z+gz*q*a.s;b.y=a.y+H*(.955+.03*q);b.yaw+=ang(a.r+Math.PI*.5+(b.lado??=R()<.5?0:Math.PI)-b.yaw)*Math.min(1,dt*6);sentado=1;b.v=0;if(b.t<0){b.est='desce';b.q=1}}
 else if(b.est==='sobe'||b.est==='desce'){b.q=lim(0,1,(b.q??0)+dt*(b.est==='sobe'?.36:-.42));const h=Math.min(1,b.q/.72),q=Math.max(0,(b.q-.72)/.28)*(b.ga??=ent(.9,1.6)),r=.33*a.s+q*a.s;b.x=a.x+gx*r;b.z=a.z+gz*r;b.y=a.y+.12+h*(H*.94-.1);b.yaw+=ang(Math.atan2(-gx,-gz)+(q>.05?Math.PI:0)-b.yaw)*Math.min(1,dt*7);sobe=q>.05?0:1;b.fase+=dt*8;b.v=0;
  if(b.q>=1&&b.est==='sobe'){b.est='galho';b.t=ent(7,18);b.lado=undefined}if(b.q<=0&&b.est==='desce'){b.est='anda';b.t=ent(3,7);b.x=a.x+gx*.9;b.z=a.z+gz*.9;b.a=lugar(a.x,a.z,6,1);troca()}}
 else{if(b.t<0){const r=R();if(r<.42){b.est='vai';b.a=[b.arv.x+Math.cos(b.arv.r)*.75,b.arv.z-Math.sin(b.arv.r)*.75];b.t=12}else if(r<.75){b.est='anda';b.a=lugar(b.arv.x,b.arv.z,7,1);b.t=ent(2,6)}else{b.est='senta';b.t=ent(3,8)}}
  const foge=Math.hypot(J.x-b.x,J.z-b.z)<3.2&&J.vel>2;if(foge&&b.est!=='vai'){b.est='vai';b.a=[b.arv.x+Math.cos(b.arv.r)*.75,b.arv.z-Math.sin(b.arv.r)*.75];b.t=12}
  if(b.est==='vai'){if(andar(b,dt,foge?4:2.1,6,.2)<.4){b.est='sobe';b.q=0;b.ga=undefined}}else if(b.est==='anda'){if(andar(b,dt,1.3,5,.2)<.5)b.t=0}else{b.v*=Math.exp(-dt*7);sentado=b.est==='senta'?1:0}
  assenta(b,chao,dt,10)}
 const S=b.sen=mis(b.sen??sentado,sentado,1-Math.exp(-dt*6)),U=b.sub=mis(b.sub??sobe,sobe,1-Math.exp(-dt*8)),w=patas(b,2,.55,.7,.42,[0,.4,.55,.95])*(1-S)*(1-U),c=Math.sin(b.fase),k=t*1.3+b.s*30;
 b.py=-S*.20*1+U*.10+Math.abs(c)*.05*w;const pit=-S*1.02-U*1.45;p3(b,0,pit+.10*c*w,0,0);p3(b,1,S*.85+U*.75+.08*Math.sin(k),S*.6*Math.sin(k*.6));
 if(S>.01||U>.01){const m=1-S-U;for(const[i,l]of[[0,1],[1,-1]]){const cl=Math.sin(b.fase+i*Math.PI);b.g[(2+i)*3]=b.g[(2+i)*3]*m+S*(.35+.12*Math.sin(k+i))+U*(-.35+cl*.45);b.g[(4+i)*3]=b.g[(4+i)*3]*m+S*(-.75-.25*Math.max(0,Math.sin(k*.7+i*2)))-U*(.35+cl*.2);b.g[(6+i)*3]=b.g[(6+i)*3]*m+S*(-.35)+U*(-.35-cl*.45);b.g[(8+i)*3]=b.g[(8+i)*3]*m+S*(1.05)+U*(.6+cl*.3);b.g[(6+i)*3+2]=S*.35*l;b.g[(2+i)*3+2]=U*.25*l}}
 const q=Math.sin(k*.9);p3(b,10,S*-.9*(b.est==='galho'?1.6:.3)+.12*q,.25*q*(1+S));p3(b,11,.1*q-S*.5,.2*q);p3(b,12,.12*Math.sin(k*.9-1),0);p3(b,13,.2*Math.sin(k*.9-1.6),0)},

cobra(b,dt,t,J,chao){b.t-=dt;if(b.t<0){b.est=R()<.7?'anda':'parado';b.t=ent(3,8);b.a=lugar(b.casa[0],b.casa[1],9,1)}if(Math.hypot(J.x-b.x,J.z-b.z)<3&&J.vel>1&&b.est!=='foge'){b.est='foge';b.t=3;const a=Math.atan2(b.x-J.x,b.z-J.z);b.a=[b.x+Math.sin(a)*10,b.z+Math.cos(a)*10]}
 if(b.est==='parado')b.v*=Math.exp(-dt*3);else if(andar(b,dt,b.est==='foge'?2.2:.55,2.5,.3)<.5)b.t=0;assenta(b,chao,dt,12);b.fase+=dt*(b.v*7+.4);const A=.12+.34*lim(0,1,b.v*2);p3(b,0,b.est==='parado'?-.0:0,Math.sin(b.fase)*A*.5);for(let i=1;i<10;i++)p3(b,i,0,Math.sin(b.fase-i*.85)*A-(i===1?Math.sin(b.fase)*A*.5:0))},
tubarao(b,dt,t,J){mar(b,dt,J,2.2,2.6,.7,5);b.fase+=dt*(2+b.v*1.3);const f=b.fase,A=.13+b.v*.02;b.agua=1;p3(b,0,-b.sob,Math.sin(f)*A*.4,lim(-.4,.4,(b.gir??0)*-.6));p3(b,1,0,Math.sin(f-.8)*A);p3(b,2,0,Math.sin(f-1.6)*A*1.5);p3(b,3,0,Math.sin(f-2.3)*A*1.9);p3(b,4,0,0,-.12+.06*Math.sin(t));p3(b,5,0,0,.12-.06*Math.sin(t))},
baleia(b,dt,t,J){mar(b,dt,J,6.5,3.2,.16,17);b.fase+=dt*(.55+b.v*.18);const f=b.fase,A=.10;b.agua=1;p3(b,0,-b.sob*.8+Math.sin(f)*.03,0,lim(-.3,.3,(b.gir??0)*-1.5));p3(b,1,Math.sin(f-.7)*A*.7,lim(-.2,.2,-(b.gir??0)));p3(b,2,Math.sin(f-1.4)*A,lim(-.2,.2,-(b.gir??0)));p3(b,3,Math.sin(f-2.2)*A*2.2);p3(b,4,0,0,-.18+.14*Math.sin(t*.5));p3(b,5,0,0,.18-.14*Math.sin(t*.5));b.jt=(b.jt??5)-dt;if(b.y>NIVEL-1.15&&b.jt<0){b.jt=ent(7,12);b.sopro=1.6;anel(b.x,b.z)}if(b.sopro>0)b.sopro-=dt},
borboleta(b,dt,t,J,chao,flores){voa(b,dt,t,J,flores,1.5,.42);const u=b.pousada?.6+.55*Math.sin(t*2.2+b.s*30):Math.sin(b.fase+=dt*(b.pla?9:23))*.95+.25;p3(b,0,-.12);p3(b,1,0,0,u);p3(b,2,0,0,-u)},
abelha(b,dt,t,J,chao,flores){voa(b,dt,t,J,flores,2.3,.10);const u=b.pousada?.1:Math.sin(t*95+b.s*40)*.85;p3(b,0,.15+b.v*.1);p3(b,1,0,0,u);p3(b,2,0,0,-u)},
joaninha(b,dt,t,J,chao,flores){voa(b,dt,t,J,flores,1.1,.10);if(b.pousada)b.t+=dt*.7;const u=b.pousada?0:Math.sin(t*80+b.s*40)*.8;p3(b,0,b.pousada?0:-.35);if(b.pousada)b.yaw+=dt*.4*Math.sin(t*.5+b.s*20);p3(b,1,0,b.pousada?-1.2:0,u);p3(b,2,0,b.pousada?1.2:0,-u)}};
for(const k in Q)VIDA[k]=quad;
function voa(b,dt,t,J,flores,vel,alt){const dj=Math.hypot(b.x-J.x,b.z-J.z);
 if(b.longe||dj>34||!b.f){if(!flores.length){b.fora=1;return}for(let i=0;i<8;i++){b.f=flores[R()*flores.length|0];if(!b.longe||Math.hypot(b.f[0]-J.x,b.f[2]-J.z)>(b.ja?9:2))break}b.x=b.f[0]+ent(-2,2);b.z=b.f[2]+ent(-2,2);b.y=b.f[1]+ent(.4,1.6);b.longe=0;b.ja=1;b.t=ent(1,5)}
 b.fora=0;b.t-=dt;const F=b.f,susto=dj<1.4&&J.vel>1;if(b.pousada){b.v=0;if(b.t<0||susto){b.pousada=0;b.t=ent(4,10);b.f=null;for(let i=0;i<10;i++){const g=flores[R()*flores.length|0];if(g&&Math.hypot(g[0]-b.x,g[2]-b.z)<9){b.f=g;break}}b.f??=F}return}
 const abe=b.sp==='abelha',k=t*1.7+b.s*50,ox=Math.sin(k)*.8+Math.sin(k*2.3)*.4,oz=Math.cos(k*.9)*.8+Math.cos(k*2.1)*.4,dx=F[0]-b.x,dz=F[2]-b.z,D=Math.hypot(dx,dz),q=Math.min(1,D/2.5),oy=(abe?.25:.7)*q+(abe?.08:.22)*Math.sin(k*3)*Math.min(1,q+.2);
 virar(b,Math.atan2(dx+ox*q*2,dz+oz*q*2),dt,abe?7:4.5);b.v+=(vel*Math.max(.25,q)-b.v)*Math.min(1,dt*3);b.x+=Math.sin(b.yaw)*b.v*dt;b.z+=Math.cos(b.yaw)*b.v*dt;b.y+=(F[1]+oy-b.y)*Math.min(1,dt*2.2);b.pla=Math.sin(k*.8)>.75;
 if(D<.14){b.pousada=1;b.x=F[0];b.z=F[2];b.y=F[1]+.03;b.t=abe?ent(1,3):ent(2,6)}}


// nasce do ovo no ponto escolhido; marinhos precisam de mar com fundura
const MARINHO={tubarao:4,baleia:10};
function nascer(sp,x,z,extra){const m=MARINHO[sp];if(m){let ok=null;for(let r=0;r<1100&&!ok;r+=8)for(let k=0;k<12;k++){const X=x+Math.cos(k*.5236)*r,Z=z+Math.sin(k*.5236)*r;if(Math.abs(X)<LADO-25&&Math.abs(Z)<LADO-25){const f=fundo(X,Z);if(f!==null&&NIVEL-f>m&&Math.hypot(X,Z)>MUNDO.RV){ok=[X,Z,f];break}}if(r===0)break}if(!ok)return null;return novo(sp,{x:ok[0],z:ok[1],y:NIVEL-(sp==='baleia'?2.5:1.5),ovo:1,...extra})}
 if(MUNDO.margem(x,z)<(sp==='crocodilo'?-6:.6))return null;const k=ent(.92,1.08);return novo(sp,{x,z,y:chaoG(x,z,PISO+40),casa:[x,z],ovo:1,s:ent(.94,1.06),cor:[k,k,k],...extra})}
function susto(x,z,r){for(const b of B)if(Q[b.sp]&&Math.hypot(b.x-x,b.z-z)<r){b.medo=1;b.mx=x;b.mz=z;b.est='olha'}}
let quadro=0;
function vive(dt,t,J,chao,flores,longe){quadro++;chaoG=chao;for(let i=0;i<B.length;i++){const b=B[i],d=Math.hypot(b.x-J.x,b.z-J.z);if(!b.ar&&d>longe){if((quadro+i)%12)continue;b.dt=Math.min(.10,dt*12)}else b.dt=dt;VIDA[b.sp](b,b.dt,t,J,chao,flores)}for(const a of aneis)a[2]+=dt}
const RAIO={elefante:[[-.75,.05,.75],.72],rino:[[-.7,.1,.9],.60],vaca:[[-.5,.4],.42],girafa:[[-.4,.4],.45],urso:[[-.4,.5],.42],crocodilo:[[-1,0,1],.35],tigre:[[0],.35],leao:[[0],.35]};
function colide(x,z,y,f){for(const b of B){const r=RAIO[b.sp];if(r&&Math.abs(b.y-y)<3&&Math.abs(b.x-x)<4&&Math.abs(b.z-z)<4)for(const o of r[0])f(b.x+Math.sin(b.yaw)*o*b.s,b.z+Math.cos(b.yaw)*o*b.s,r[1]*b.s)}}
const M=Array.from({length:20},()=>new Float32Array(12));
function pose(b,d,o,CAM,base){const E=MOD[b.sp].o,g=b.g;d[o]=b.x-CAM[0];d[o+1]=b.y+(b.py??0)*b.s-CAM[1];d[o+2]=b.z-CAM[2];d[o+3]=b.s;d[o+4]=Math.sin(b.yaw);d[o+5]=Math.cos(b.yaw);d[o+6]=b.agua&&!b.pulo?1:0;d[o+7]=b.holo??0;d[o+8]=b.cor[0];d[o+9]=b.cor[1];d[o+10]=b.cor[2];d[o+11]=0;
 for(let i=0;i<E.length;i++){const[p,[X,Y,Z]]=E[i],x=g[i*3],y=g[i*3+1],z=g[i*3+2],a=Math.cos(x),s=Math.sin(x),c=Math.cos(y),e=Math.sin(y),f=Math.cos(z),h=Math.sin(z),m=M[i];
  // R = Ry * Rx * Rz, em torno da junta
  const r0=c*f+e*s*h,r1=-c*h+e*s*f,r2=e*a,r4=a*h,r5=a*f,r6=-s,r8=-e*f+c*s*h,r9=e*h+c*s*f,r10=c*a,t0=X-(r0*X+r1*Y+r2*Z),t1=Y-(r4*X+r5*Y+r6*Z),t2=Z-(r8*X+r9*Y+r10*Z);
  if(p<0&&base){const P=base,z=[r0,r4,r8,r1,r5,r9,r2,r6,r10,t0,t1,t2];for(let l=0;l<3;l++)for(let k=0;k<4;k++)m[l*4+k]=P[l]*z[k*3]+P[4+l]*z[k*3+1]+P[8+l]*z[k*3+2]+(k===3?P[12+l]:0)}else if(p<0){m[0]=r0;m[1]=r1;m[2]=r2;m[3]=t0;m[4]=r4;m[5]=r5;m[6]=r6;m[7]=t1;m[8]=r8;m[9]=r9;m[10]=r10;m[11]=t2}
  else{const P=M[p];for(let l=0;l<12;l+=4){const A=P[l],B2=P[l+1],C=P[l+2];m[l]=A*r0+B2*r4+C*r8;m[l+1]=A*r1+B2*r5+C*r9;m[l+2]=A*r2+B2*r6+C*r10;m[l+3]=A*t0+B2*t1+C*t2+P[l+3]}}
  d.set(m,o+12+i*12)}}
return{VIDA,RAIO,novo,virar,B,LARG,vive,pose,colide,aneis,nascer,susto,p3,anel}});
