// Veículos: medidas, física e animação. Frente = +z do modelo; yaw 0 aponta para +z.
const criarVeiculos=(()=>{
const {NIVEL,PISO,LADO,fundo}=MUNDO,TAU=Math.PI*2,lim=(a,b,x)=>x<a?a:x>b?b:x,mis=(a,b,t)=>a+(b-a)*t;
// tipo, meia-largura, comprimento (atrás, frente), altura, assento, câmera (distância, altura), velocidade, aceleração, giro, calado, turbina = som
const DEF={
 carro:{nome:'Carro',tipo:'terra',w:1.0,z:[-2.3,2.3],h:1.25,seat:[.36,.05,-.1],cam:[6.5,1.5],v:33,a:11,g:1.5,eixos:[-1.32,1.38,.8],r:.36,som:[70,3.2]},
 moto:{nome:'Moto',tipo:'moto',w:.4,z:[-1.1,1.15],h:1.1,seat:[0,.0,-.38],cam:[4.6,1.5],v:38,a:14,g:1.9,eixos:[-.70,.78,.05],r:.34,som:[95,4.2],aberto:1},
 helicoptero:{nome:'Helicóptero',tipo:'heli',w:1.1,z:[-5.7,2.3],h:3.2,seat:[0,.6,.6],cam:[12,2.6],v:32,a:9,g:1.3,sobe:9,som:[42,1.0]},
 nave:{nome:'Nave espacial',tipo:'heli',w:3.6,z:[-3.6,3.6],h:2.6,seat:[0,.9,0],cam:[13,2.6],v:52,a:26,g:2.0,sobe:22,som:[150,1.5],ufo:1},
 monomotor:{nome:'Monomotor',tipo:'aviao',w:1.2,z:[-4.2,3.0],h:2.5,seat:[.2,.8,.3],cam:[12,2.8],v:46,a:9,g:.95,dec:15,som:[60,2.2]},
 caca:{nome:'Caça a jato',tipo:'aviao',w:1.6,z:[-6.4,8.2],h:3,seat:[0,1.3,4],cam:[18,4],v:72,a:20,g:1.15,dec:26,som:[110,1.6]},
 jato:{nome:'Avião de passageiros',tipo:'aviao',w:2.6,z:[-17,17.5],h:6,seat:[0,3.2,14],cam:[42,9],v:62,a:11,g:.62,dec:27,som:[80,1.2]},
 lancha:{nome:'Lancha',tipo:'barco',w:1.15,z:[-3.3,3.6],h:1.4,seat:[0,.32,-.50],cam:[8,2.2],v:26,a:9,g:1.15,cal:.5,som:[58,2.8],aberto:1},
 titanic:{nome:'Titanic',tipo:'barco',w:37.5,z:[-135,135],h:26,seat:[0,23.2,63.6],cam:[185,44],v:20,a:2.2,g:.11,cal:10.5,conv:11,sai:112,fumo:[38,12,-14,-40],yf:59,sol:MOD.titanic.sol,som:[34,.7],navio:1},
 submarino:{nome:'Submarino',tipo:'sub',w:1.8,z:[-7,6.4],h:3,seat:[0,-.6,4],cam:[17,3.5],v:17,a:5,g:.75,cal:1.9,sobe:4.5,som:[46,1.2]}};
const MZ=[-134.5,-124,-108,-80,0,70,98,118,130,135.5],MW=[10,24,33,37,37.5,37.2,32,20,9,.8];
// meia-largura do casco do Titanic em cada ponto do comprimento
const meia=z=>{if(z<=MZ[0]||z>=MZ[9])return 0;let i=0;while(z>MZ[i+1])i++;return mis(MW[i],MW[i+1],(z-MZ[i])/(MZ[i+1]-MZ[i]))};
// convés e paredes do navio: devolve o piso alcançável e o empurrão para fora das paredes (medidas do navio)
function navio(v,X,Z,y,r,al,sobe){const d=v.d;let piso=null,ex=0,ez=0;y-=v.y;const w=meia(Z);if(w&&Math.abs(X)<w+r){if(y>=d.conv-sobe)piso=d.conv;else if(y+al>-d.cal){const f=w+r-Math.abs(X);if(f>5)piso=d.conv;else ex=Math.sign(X||1)*f}}
 for(const b of d.sol){if(X<b[0]-r||X>b[1]+r||Z<b[4]-r||Z>b[5]+r||y>b[3]+.2||y+al<b[2]+.05)continue;if(y>=b[3]-sobe){if(X>b[0]-.1&&X<b[1]+.1&&Z>b[4]-.1&&Z<b[5]+.1||b[3]-y<.1)piso=Math.max(piso??-99,b[3]);if(b[3]-y<.1)continue;if(b[3]-y<=sobe){piso=Math.max(piso??-99,b[3]);continue}}
  const e=[X-b[0]+r,b[1]+r-X,Z-b[4]+r,b[5]+r-Z],m=Math.min(...e);if(m===e[0])ex-=m;else if(m===e[1])ex+=m;else if(m===e[2])ez-=m;else ez+=m;X+=m===e[0]?-m:m===e[1]?m:0;Z+=m===e[2]?-m:m===e[3]?m:0}
 return{piso:piso===null?null:piso+v.y,ex,ez}}
// chão do navio para outros veículos pousarem
const conves=(x,z,y)=>{let h=0;for(const v of V)if(v.d.sol&&Math.abs(v.x-x)+Math.abs(v.z-z)<220){const[X,Z]=local(v,x,z);if(Math.abs(X)<meia(Z)&&y>v.y+v.d.conv-2)h=Math.max(h,v.y+v.d.conv);if(h)for(const b of v.d.sol)if(X>b[0]&&X<b[1]&&Z>b[4]&&Z<b[5]&&y>v.y+b[3]-1.2)h=Math.max(h,v.y+b[3])}return h};
const V=[];const novo=(k,x,y,z,yaw)=>{const d=DEF[k],v={sp:k,d,x,y,z,yaw,s:1,v:0,vy:0,pit:0,rol:0,fase:0,rot:0,vol:0,py:0,cor:[1,1,1],g:new Float32Array(MOD[k].o.length*3),chao:true};V.push(v);return v};
const local=(v,X,Z)=>{const x=X-v.x,z=Z-v.z,s=Math.sin(v.yaw),c=Math.cos(v.yaw);return[x*c-z*s,x*s+z*c]},mundo=(v,X,Z)=>{const s=Math.sin(v.yaw),c=Math.cos(v.yaw);return[v.x+X*c+Z*s,v.z-X*s+Z*c]};
const funda=(x,z)=>{const f=fundo(x,z);return f===null?0:NIVEL-f};
// a posição cabe? (usado no holograma e na navegação)
function cabeAgua(v,d,x,z,yaw,seco){const s=Math.sin(yaw),c=Math.cos(yaw),n=d.navio?18:4;for(let i=0;i<=n;i++)for(const k of[-1,0,1]){const Z=mis(d.z[0],d.z[1],i/n),X=d.w*k*.9,px=x+X*c+Z*s,pz=z-X*s+Z*c;if(funda(px,pz)<d.cal+.25)return false;if(seco&&seco(px,pz))return false}return true}
let lado;
function dirige(v,dt,c,chao,cheio){const d=v.d,s=Math.sin(v.yaw),co=Math.cos(v.yaw),tp=d.tipo;let giro=0;
 const freio=c.y*v.v<0?2.2:1;
 if(tp==='terra'||tp==='moto'){const naAgua=MUNDO.margem(v.x,v.z)<-.5&&v.y<NIVEL,mx=(c.y<0?.35:1)*d.v*(naAgua?.15:1);v.v+=c.y*d.a*freio*dt*(Math.abs(v.v)<mx||c.y*v.v<0?1:0);v.v*=Math.exp(-dt*(c.y?.12:.7)*(naAgua?12:1));if(!c.y&&Math.abs(v.v)<.15)v.v=0;
  v.vol+=(c.x-v.vol)*(1-Math.exp(-dt*7));giro=v.vol*d.g*lim(-1,1,v.v/7)*(1-.45*Math.min(1,Math.abs(v.v)/d.v));v.yaw-=giro*dt;
  const nx=v.x+s*v.v*dt,nz=v.z+co*v.v*dt,H=(X,Z,x=v.x,z=v.z)=>{const a=x+X*co+Z*s,b=z-X*s+Z*co;return chao(a,b,v.y)},sg=v.v>=0?1:-1,zf=sg>0?d.z[1]:d.z[0];
  let bat=false;for(const k of[-.85,0,.85])if(H(d.w*k,zf,nx,nz)-v.y>1.15||cheio(nx+d.w*k*co+zf*s,v.y+1.3,nz-d.w*k*s+zf*co))bat=true;
  if(bat||Math.hypot(nx,nz)>MUNDO.RM+7){if(Math.abs(v.v)>6)v.bateu=Math.abs(v.v);v.v*=-.25}else{v.x=nx;v.z=nz}
  const [ta,tf,b]=d.eixos,f1=H(b,tf),f2=H(-b,tf),r1=H(b,ta),r2=H(-b,ta),alvo=(f1+f2+r1+r2)/4;
  if(v.y>alvo+.06){v.vy-=22*dt;v.y+=v.vy*dt;v.chao=false;if(v.y<=alvo){v.y=alvo;v.vy=0;v.chao=true}}else{v.y+=(alvo-v.y)*(1-Math.exp(-dt*14));v.vy=0;v.chao=true}
  const k=1-Math.exp(-dt*9);v.pit+=(v.chao?-Math.atan2((f1+f2-r1-r2)/2,tf-ta)-v.pit:0)*k;const inc=tp==='moto'?giro*Math.min(1,Math.abs(v.v)/14)*.62:-Math.atan2(f2+r2-f1-r1,4*b)*-1-giro*Math.abs(v.v)*.0025;v.rol+=(inc-v.rol)*k;v.rot+=v.v*dt/d.r}
 else if(tp==='heli'){const lig=c.on?1:Math.max(0,(v.lig??0)-dt*.4);v.lig=c.on?Math.min(1,(v.lig??0)+dt*.8):lig;const y0=chao(v.x,v.z,v.y),sup=Math.max(y0,NIVEL*(MUNDO.margem(v.x,v.z)<0?1:0)),ar=v.y>sup+.15;
  const alvo=c.on&&(ar||c.up)?c.y*d.v*(c.y<0?.45:1):0;v.v+=lim(-d.a*dt,d.a*dt,alvo-v.v);giro=c.x*d.g*(ar?1:.0);v.gi=mis(v.gi??0,giro,1-Math.exp(-dt*5));v.yaw-=v.gi*dt;
  const vy=c.on?((c.up?1:0)-(c.down?1:0))*d.sobe:-6;v.vy+=(vy*(v.lig>.6||!c.on?1:.0)-v.vy)*(1-Math.exp(-dt*2.5));let ny=v.y+v.vy*dt;if(ny<=sup){ny=sup;v.vy=Math.max(0,v.vy);v.v*=Math.exp(-dt*4)}v.y=Math.min(ny,MUNDO.ALT+90);
  mover(v,dt,cheio);const k=1-Math.exp(-dt*4);v.pit+=((ar?v.v/d.v*.28:0)-v.pit)*k;v.rol+=((ar?v.gi*.28*Math.min(1,Math.abs(v.v)/10+.25):0)-v.rol)*k;v.rot+=dt*(d.ufo?2.2:32)*v.lig}
 else if(tp==='aviao'){const y0=Math.max(chao(v.x,v.z,v.y),MUNDO.margem(v.x,v.z)<0?NIVEL:0),ar=v.y>y0+.12;v.acel??=0;
  if(c.on){v.acel=lim(0,1,v.acel+c.y*dt*.55)}else v.acel=Math.max(0,v.acel-dt*.3);
  const alvo=Math.max(v.acel*d.v,ar?d.dec*.72:0);v.v+=lim(-d.a*dt*(ar?.55:1.2),d.a*dt,alvo-v.v);v.v=Math.max(0,v.v);
  const pq=((c.up?1:0)-(c.down?1:0))*(d.v>80?.55:.62);let tg=pq;if(ar&&v.v<d.dec*.85)tg=-.35;if(!ar)tg=v.v>d.dec?Math.max(0,pq):0;
  v.pt=mis(v.pt??0,tg,1-Math.exp(-dt*1.6));giro=c.x*d.g*(ar?1:lim(0,1,v.v/6)*(1-lim(0,.85,v.v/d.dec)));v.gi=mis(v.gi??0,giro,1-Math.exp(-dt*2.6));v.yaw-=v.gi*dt;
  let vy=Math.sin(v.pt)*v.v;if(ar&&v.v<d.dec*.85)vy-=(d.dec*.85-v.v)*.55;let ny=v.y+vy*dt;if(ny<=y0){if(vy<-14)v.bateu=20;ny=y0;v.pt=Math.max(0,v.pt)}v.y=Math.min(ny,MUNDO.ALT+120);v.vy=vy;
  mover(v,dt,cheio,Math.cos(v.pt));const k=1-Math.exp(-dt*3);v.pit+=(-v.pt-v.pit)*k;v.rol+=((ar?v.gi*.95:0)-v.rol)*k;v.rot+=dt*(c.on||v.v>2?8+v.acel*46:0);v.rod=(v.rod??0)+(ar?0:v.v*dt/.3)}
 else{const mx=(c.y<0?.4:1)*d.v;v.v+=(c.y*mx-v.v)*(1-Math.exp(-dt*d.a/d.v*(c.y?1:.45)));v.vol+=(c.x-v.vol)*(1-Math.exp(-dt*(d.navio?.6:3)));giro=v.vol*d.g*lim(-1,1,v.v/(d.v*.35));const ny=v.yaw-giro*dt,nx=v.x+s*v.v*dt,nz=v.z+co*v.v*dt;
  if(cabeAgua(v,d,nx,nz,ny,(x,z)=>false)){v.x=nx;v.z=nz;v.yaw=ny}else{if(cabeAgua(v,d,v.x,v.z,ny))v.yaw=ny;if(Math.abs(v.v)>5)v.bateu=Math.abs(v.v);v.v*=-.2}
  const t=performance.now()/1000,o=d.navio?.10:.07;let y=NIVEL-(d.navio?0:.04)+Math.sin(t*(d.navio?.5:1.3)+v.x*.1)*o;
  if(tp==='sub'){v.fun??=0;v.vy+=(((c.up?1:0)-(c.down?1:0))*d.sobe-v.vy)*(1-Math.exp(-dt*2));const f=fundo(v.x,v.z)??PISO;v.fun=lim(0,Math.max(0,NIVEL-f-d.cal-.6-.35),v.fun-v.vy*dt);if(v.fun<=0&&v.vy>0)v.vy=0;y=y*1-.35-v.fun;v.pit+=(-v.vy*.05*Math.min(1,Math.abs(v.v)/6)-v.pit)*(1-Math.exp(-dt*3))}else v.pit+=(-(d.navio?0:lim(0,.16,v.v/d.v*.16))+Math.sin(t*(d.navio?.4:1.1)+v.z*.1)*(d.navio?.0008:.02)-v.pit)*(1-Math.exp(-dt*3));
  v.y=y;v.rol+=(giro*(d.navio?.05:.30)+Math.sin(t*(d.navio?.35:.9))*(d.navio?.0012:.025)-v.rol)*(1-Math.exp(-dt*3));v.rot+=dt*(v.v*2.2+(c.on?1:0))}
 anima(v,c)}
// voo: para na parede ou no limite do mundo
function mover(v,dt,cheio,k=1){const s=Math.sin(v.yaw),c=Math.cos(v.yaw),d=v.d,nx=v.x+s*v.v*dt*k,nz=v.z+c*v.v*dt*k,z=v.v>=0?d.z[1]:d.z[0];const R=Math.hypot(nx,nz),Lm=d.tipo==='aviao'&&v.y<MUNDO.HM+8?MUNDO.RM-d.z[1]-6:MUNDO.RM+4;let b=R>Lm;if(b&&d.tipo==='aviao'){v.x=nx*Lm/R;v.z=nz*Lm/R;v.yaw+=dt*1.2;return}for(const q of[-.7,0,.7])for(const h of[.6,d.h*.6])if(cheio(nx+d.w*q*c+z*s,v.y+h,nz-d.w*q*s+z*c))b=true;if(b){if(Math.abs(v.v)>8)v.bateu=Math.abs(v.v);v.v*=-.15;if(v.acel)v.acel=0}else{v.x=nx;v.z=nz}}
function anima(v,c){const g=v.g,p=(i,x,y=0,z=0)=>{g[i*3]=x;g[i*3+1]=y;g[i*3+2]=z},r=v.rot%TAU;p(0,v.pit,0,v.rol);
 switch(v.sp){case'carro':p(1,r,-v.vol*.5);p(2,r,-v.vol*.5);p(3,r);p(4,r);break;case'moto':p(1,0,-v.vol*.32);p(2,r);p(3,r);break;case'helicoptero':p(1,0,r);p(2,r*1.7);break;case'nave':p(1,0,r);break;case'monomotor':p(1,0,0,r);p(2,v.rod??0);p(3,v.rod??0);break;case'caca':for(const i of[1,2,3])p(i,v.rod??0);break;case'jato':for(const i of[1,2,3])p(i,v.rod??0);p(4,0,0,r);p(5,0,0,-r);break;case'titanic':p(1,0,0,r);p(2,0,0,-r);break;default:if(MOD[v.sp].o.length>1)p(1,0,0,r)}}
return{DEF,V,novo,dirige,local,mundo,cabeAgua,funda,anima,meia,navio,conves}});
