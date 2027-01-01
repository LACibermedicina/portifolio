import * as T from './three.module.min.js';
const {AREAS,APPS}=window,$=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s),pub=APPS[0].c===undefined;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),lim=(v,a,b)=>Math.min(b,Math.max(a,v)),mix=(a,b,k)=>a+(b-a)*k;
const calmo=matchMedia('(prefers-reduced-motion:reduce)'),sem3d=()=>document.body.classList.contains('sem3d');
const AR=Object.fromEntries(AREAS.map(a=>[a.id,a])),MES='jan fev mar abr mai jun jul ago set out nov dez'.split(' ');
const CURTO={saude:'Saúde',formacao:'Formação',aprender:'Aprender',musica:'Música',negocios:'Negócios',engenharia:'Engenharia'};
const ESTAGIO=['Em planejamento','Protótipo ou demonstração','Funciona e segue em evolução','Pronto para uso'],EIXOS=['Produto','Infraestrutura','Usabilidade','Qualidade','Usuários'];
const quando=p=>p.d?`${+p.d.slice(8)} ${MES[p.d.slice(5,7)-1]} ${p.d.slice(0,4)}`:'Ponto de partida';

/* ---------- linha do tempo: cada app ganha uma posição nos trilhos ---------- */
const PASSO=4.6,PORTAIS=[];let L=12,ult='';
APPS.forEach((p,i)=>{const m=p.d.slice(0,7);if(m!==ult){PORTAIS.push({s:L+1,m,t:MES[m.slice(5)-1].toUpperCase(),r:`${MES[m.slice(5)-1]}${m.slice(0,4)!==ult.slice(0,4)?' '+m.slice(0,4):''}`});L+=6.5;ult=m}p.s=L;p.lado=i%2?1:-1;L+=PASSO});
PORTAIS.push({s:L+3,t:'2027',fim:1});const FIM=L+1;
let s=0,alvo=0,app=null,foco=null,filtro=null,tocando=!calmo.matches,quieto=0,fimDito=false;

/* ---------- ícones em 2D, para aparelhos sem 3D ---------- */
function icone2d(p){const c=document.createElement('canvas'),u=8,x=c.getContext('2d');c.width=c.height=22*u+10;c.setAttribute('aria-hidden','true');if(!x)return c;
  for(const [d,k] of[[8,.45],[0,1]])for(let i=0;i<484;i++){const ch=p.i.s[i];if(ch==='.')continue;const X=i%22*u+d,Y=(i/22|0)*u+d;x.fillStyle='#'+p.i.p[ch.charCodeAt(0)-97];x.fillRect(X,Y,u,u);
    if(k<1){x.fillStyle='#0007';x.fillRect(X,Y,u,u)}else{x.fillStyle='#fff3';x.fillRect(X,Y,u,1.5);x.fillRect(X,Y,1.5,u);x.fillStyle='#0002';x.fillRect(X,Y+u-1.5,u,1.5);x.fillRect(X+u-1.5,Y,1.5,u)}}
  return c}
function plano(){document.body.classList.add('sem3d');let m=null;$$('#apps button').forEach((b,i)=>{const p=APPS[i],k=p.d.slice(0,7);b.hidden=false;b.style.cssText=`--a:${AR[p.a].c};--p:${p.c}%`;if(b.querySelector('canvas'))return;b.prepend(icone2d(p));
  if(k!==m){m=k;const h=document.createElement('h2');h.textContent=k?`${MES[k.slice(5)-1]} ${k.slice(0,4)}`:'Ponto de partida';b.before(h)}});fala(null)}

/* ---------- interface ---------- */
$('#nav').innerHTML=AREAS.map(a=>`<button data-a="${a.id}" aria-pressed="false" style="--a:${a.c}">${CURTO[a.id]}</button>`).join('')+(pub?'':'<button data-m>Conclusão</button>');
$('#lista').innerHTML=APPS.map(p=>`<option value="${esc(p.n)}">`).join('');
$('#apps').innerHTML=APPS.map((p,i)=>`<button data-i="${i}" hidden style="--a:${AR[p.a].c}" aria-label="${esc(p.n+(pub?'':', '+p.c+'% concluído')+'. '+p.t)}"><span>${esc(p.n)}${pub?'':`<i style="--p:${p.c}%"></i>`}</span></button>`).join('');
const BT=[...$$('#apps button')],tempo=$('#tempo');tempo.max=FIM;
$('#trilho').insertAdjacentHTML('afterbegin',PORTAIS.filter(p=>!p.fim).map(p=>`<b style="left:${p.s/FIM*100}%">${p.r}</b>`).join('')+APPS.map(p=>`<i style="left:${p.s/FIM*100}%;--a:${AR[p.a].c}"></i>`).join(''));
const PT=[...$$('#trilho i')],MB=[...$$('#trilho b')];
function rotulosMes(){let d=-9;const atual=PORTAIS.filter(p=>!p.fim&&p.s<=s+5).length-1;MB.forEach((b,i)=>{b.classList.toggle('on',i===atual);b.style.visibility='';});
  // o mês atual sempre aparece; os outros cedem lugar quando não cabem
  const cx=MB.map(b=>{const x=b.offsetLeft;return[x,x+b.offsetWidth+8]}),W=$('#trilho').offsetWidth;const ok=[];[atual,...MB.keys()].forEach(i=>{if(i<0||ok.includes(i))return;if(cx[i][1]-8>W+14||ok.some(j=>cx[i][0]<cx[j][1]&&cx[j][0]<cx[i][1]))MB[i].style.visibility='hidden';else ok.push(i)})}
function fala(p){const f=$('#fala');f.classList.remove('troca');f.innerHTML=p?`<small>${quando(p)} · ${AR[p.a].n}</small><b>${esc(p.n)}</b><div>${esc(p.t)}</div>`:sem3d()?'<div>Toque em um app para abrir o quadro dele.</div>':s>FIM-9?'<b>Próxima parada: 2027</b>':'<div>Embarque: cada parada é um app. Arraste para viajar no tempo.</div>';void f.offsetWidth;f.classList.add('troca')}
function destaca(p){if(foco===p&&!(s>FIM-9&&!p&&!fimDito))return;fimDito=s>FIM-9&&!p;foco=p;BT.forEach((b,i)=>b.classList.toggle('on',APPS[i]===p));PT.forEach((b,i)=>b.classList.toggle('on',APPS[i]===p));if(!app)fala(p);if(p)mundo?.pula(p)}
function botao(){const b=$('#toca');b.innerHTML=tocando?'<svg viewBox="0 0 24 24"><path d="M5 4h5v16H5zM14 4h5v16h-5z"/></svg>':'<svg viewBox="0 0 24 24"><path d="M6 3l15 9-15 9z"/></svg>';b.setAttribute('aria-label',tocando?'Pausar viagem':'Continuar viagem')}
function toca(v=!tocando){tocando=v;quieto=0;if(v&&alvo>=FIM-1)alvo=0;botao()}
const serve=p=>!filtro||p.a===filtro,mexeu=()=>quieto=3.5;
function vai(v){alvo=lim(v,0,FIM);mexeu()}
function vizinho(d){const V=APPS.filter(serve),b=app||foco;if(app){return V[(V.indexOf(app)+d+V.length)%V.length]||V[0]}const r=b?b.s:0;return d>0?V.find(p=>p.s>r+.1)||V[V.length-1]:V.findLast(p=>p.s<r-.1)||V[0]}
function filtra(id){filtro=filtro===id?null:id;$$('#nav [data-a]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.a===filtro));PT.forEach((b,i)=>b.classList.toggle('fora',!serve(APPS[i])));
  if(sem3d())BT.forEach((b,i)=>b.style.display=serve(APPS[i])?'':'none');
  if(filtro){const r=s+2,p=APPS.find(p=>serve(p)&&p.s>=r)||APPS.find(serve);if(app)fechaApp(true);vai(p.s-4.8);quieto=1.5}}
function abreApp(p){if(!serve(p))filtra(filtro);app=p;destaca(p);alvo=lim(p.s-4.2,0,FIM);const a=AR[p.a],q=$('#quadro');q.style.setProperty('--c',a.c);q.style.setProperty('--l',a.l);
  const link=p.u?`<a class="bt" href="${p.u}">${p.cl?'Abrir no Claude':'Abrir o app'}</a>`:`<p>${p.off?`O endereço ${p.off} não abre com segurança hoje.`:'Ainda sem endereço público.'}</p>`;
  q.innerHTML=`<header><div><p class="area">${a.n}</p><h2 id="qn" tabindex="-1">${esc(p.n)}</h2></div><button class="x" data-x aria-label="Fechar quadro">✕</button></header>
  <p class="t">${esc(p.t)}</p><ul>${p.f.map(f=>`<li>${esc(f)}</li>`).join('')}</ul>
  ${pub?'':`<div class="conc"><b>${p.c}%</b><span>${ESTAGIO[p.e]}</span><div class="eixos">${p.k.map((k,i)=>`<div><span>${EIXOS[i]}</span><i style="--p:${k}%"></i><em>${k}%</em></div>`).join('')}</div></div><p class="prox"><b>Próximo passo</b>${esc(p.x)}</p>`}
  ${p.d?`<p class="prox">Primeiro registro: ${quando(p)}</p>`:''}
  <div class="pe">${link}<button class="bt" data-d="-1" aria-label="App anterior">◀</button><button class="bt" data-d="1" aria-label="Próximo app">▶</button></div>`;
  q.hidden=false;q.scrollTop=0;document.body.classList.add('aberto');if(sem3d())$('#quadro .t').before(icone2d(p));$('#qn').focus({preventScroll:true});mundo?.monta(p)}
function fechaApp(mudo){if(!app)return;const p=app;app=null;$('#quadro').hidden=true;document.body.classList.remove('aberto');alvo=lim(p.s-4.8,0,FIM);mexeu();if(!mudo){fala(sem3d()?null:p);BT[APPS.indexOf(p)].focus({preventScroll:true})}}
addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(b.id==='toca')return toca();if('m' in d)return metodo();if('x' in d)return b.closest('dialog')?b.closest('dialog').close():fechaApp();
  if(d.d)return abreApp(vizinho(+d.d));if(d.i!==undefined)return abreApp(APPS[d.i]);if(d.a)filtra(d.a)});
for(const ev of['pointerover','focusin'])$('#apps').addEventListener(ev,e=>{const b=e.target.closest('button');if(b&&!app){destaca(APPS[b.dataset.i]);quieto=Math.max(quieto,4)}});
tempo.addEventListener('input',()=>vai(+tempo.value));
addEventListener('keydown',e=>{if($('#metodo').open)return;const k=e.key;if(k==='Escape'){app?fechaApp():filtro&&filtra(filtro);return}
  if(/^(INPUT)$/.test(e.target.tagName)&&e.target!==tempo)return;const d=k==='ArrowRight'||k==='ArrowUp'?1:k==='ArrowLeft'||k==='ArrowDown'?-1:0;
  if(d&&!(app&&/Up|Down/.test(k))){e.preventDefault();const p=vizinho(d);app?abreApp(p):(vai(p.s-4.8),destaca(p))}
  else if(k===' '&&e.target===document.body){e.preventDefault();toca()}else if(k==='Enter'&&foco&&!app&&(e.target===document.body||e.target===tempo))abreApp(foco)});
$('#q').addEventListener('input',e=>{const v=e.target.value.trim().toLowerCase(),p=v&&APPS.find(p=>p.n.toLowerCase()===v);if(p){e.target.value='';e.target.blur();abreApp(p)}});
$('#q').addEventListener('keydown',e=>{if(e.key!=='Enter')return;const v=e.target.value.trim().toLowerCase(),p=v&&APPS.find(p=>(p.n+' '+p.t+' '+p.f.join(' ')).toLowerCase().includes(v));if(p){e.target.value='';abreApp(p)}else if(v)$('#fala').innerHTML=`<div>Nenhum app com “${esc(v)}”.</div>`});
function metodo(){const m=$('#metodo'),med=Math.round(APPS.reduce((s,p)=>s+p.c,0)/APPS.length),off=APPS.filter(p=>p.off);
  m.innerHTML=`<header><h2 id="mt">${med}% concluído, em média</h2><button class="x" data-x aria-label="Fechar">✕</button></header>
  <p>${AREAS.map(a=>{const V=APPS.filter(p=>p.a===a.id);return`${CURTO[a.id]} ${Math.round(V.reduce((s,p)=>s+p.c,0)/V.length)}%`}).join(' · ')}</p>
  <p>O teto hoje é 85%: nenhum projeto informou usuários ativos, então esses 15 pontos contam zero.</p>
  <table><tr><th>Eixo</th><th>O que conta</th><th>Peso</th></tr>
  <tr><td>Produto</td><td>Estágio: plano, protótipo, em evolução ou pronto</td><td>25</td></tr>
  <tr><td>Infraestrutura</td><td>No ar com HTTPS, servidor e banco, publicação automática, cópia de segurança</td><td>20</td></tr>
  <tr><td>Usabilidade</td><td>Celular, acessibilidade, ajuda, idiomas, instalação</td><td>20</td></tr>
  <tr><td>Qualidade</td><td>Testes, verificação automática, proteção do servidor, privacidade</td><td>15</td></tr>
  <tr><td>Usuários</td><td>Contas (2), métricas (3) e usuários ativos (15)</td><td>20</td></tr></table>
  <p>O que não se aplica a um projeto sai da conta dele. A medição leu o código e testou os endereços em 31 de dezembro de 2026. O estágio do produto é uma avaliação feita a partir da documentação.</p>
  <p>A ordem na linha do tempo segue o primeiro registro de cada app no histórico do código. Um app refeito em outro repositório pode ter começado antes.</p>
  <h3>Resolver primeiro</h3><p>${off.map(p=>`<b>${esc(p.n)}</b> (${p.off})`).join(', ')} não abrem com segurança.</p>`;m.showModal()}
$('#metodo').addEventListener('click',e=>{if(e.target===e.currentTarget)e.target.close()});

/* ---------- mundo em voxel: um só trajeto, do primeiro app até hoje ---------- */
let mundo=null;
function criaMundo(){
  const cv=$('#cena'),R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});
  R.toneMapping=T.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
  const S=new T.Scene(),cam=new T.PerspectiveCamera(42,1,.5,260),hemi=new T.HemisphereLight('#fff','#ffcf9a',1.9),sol=new T.DirectionalLight('#fff',3);S.add(hemi,sol,sol.target);
  sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);sol.shadow.radius=4;sol.shadow.bias=-.0005;sol.shadow.normalBias=.04;{const k=sol.shadow.camera;k.left=-20;k.right=20;k.top=24;k.bottom=-20;k.near=1;k.far=90;k.updateProjectionMatrix()}
  // o horizonte curva para baixo e o cenário brota do chão à frente do trem
  const uS={value:0},CURVA=.0026;
  const dobra=(m,cresce)=>{m.onBeforeCompile=h=>{h.uniforms.uS=uS;h.vertexShader='uniform float uS;\n'+h.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
${cresce?`float sy=length(instanceMatrix[1].xyz),ah=-instanceMatrix[3].z-uS,hz=fract(sin(dot(instanceMatrix[3].xz,vec2(12.98,78.23)))*437.5);
float g=clamp((47.-ah)/11.-hz*.55,0.,1.);float q=g-1.;g=1.+2.4*q*q*q+1.4*q*q;transformed*=step(.001,g)*mix(.3,1.,min(g,1.));transformed.y-=(1.-g)*9./sy;`:''}`)
    .replace('#include <project_vertex>',`#include <project_vertex>
mvPosition.y-=${CURVA}*mvPosition.z*mvPosition.z;gl_Position=projectionMatrix*mvPosition;`)};m.customProgramCacheKey=()=>'d'+!!cresce;return m};
  const h=.42,sh=new T.Shape([[-h,-h],[h,-h],[h,h],[-h,h]].map(p=>new T.Vector2(...p))),cubo=new T.ExtrudeGeometry(sh,{depth:.84,bevelEnabled:true,bevelThickness:.07,bevelSize:.07,bevelSegments:1});cubo.center();cubo.scale(1.025,1.025,1.025);
  const mat=dobra(new T.MeshStandardMaterial({roughness:.48})),chao=dobra(new T.MeshStandardMaterial({roughness:.85}),1),luz=dobra(new T.MeshBasicMaterial(),1),brilho=dobra(new T.MeshBasicMaterial({toneMapped:false}));
  const M=new T.Matrix4(),Q=new T.Quaternion(),P=new T.Vector3(),E=new T.Vector3(),C=new T.Color(),EY=new T.Vector3(0,1,0);
  const semente=n=>()=>(n=(n*16807)%2147483647)/2147483647,r=semente(4242);
  function blocos(B,m=mat,sombra=true){const I=new T.InstancedMesh(cubo,m,B.length);B.forEach((b,i)=>{M.compose(P.set(b[0],b[1],b[2]),Q.setFromAxisAngle(EY,b[8]||0),E.set(b[3],b[4],b[5]));I.setMatrixAt(i,M);I.setColorAt(i,C.set(b[6]).multiplyScalar(b[7]||1))});I.castShadow=I.receiveShadow=sombra;I.frustumCulled=false;return I}
  const X=s=>6*Math.sin(s*.05)+2.5*Math.sin(s*.021+1),Y=s=>1.1*Math.sin(s*.041)+.5*Math.sin(s*.097),RUMO=s=>-Math.atan2(X(s+.5)-X(s-.5),1);
  const lado=(s,d)=>{const a=RUMO(s);return[X(s)+Math.cos(a)*d,-s-Math.sin(a)*d]};

  /* cenário em trechos */
  const TR=22,TRE=[];const trecho=s=>TRE[lim(Math.floor((s+18)/TR),0,99)]||=({a:Math.floor((s+18)/TR)*TR-18,b:[],l:[]});const FM=FIM+48;
  const põe=(s,...b)=>trecho(s).b.push(b),acende=(s,...b)=>trecho(s).l.push(b);
  const arv=(s,x,z,y,e=1)=>{const v=['#3f9b49','#58b04e','#2f8a5a'][r()*3|0];põe(s,x,y+.5*e,z,.4*e,1.1*e,.4*e,'#8a5a3c');põe(s,x,y+1.5*e,z,1.8*e,1.1*e,1.8*e,v);põe(s,x+.1,y+2.4*e,z,1.2*e,.9*e,1.2*e,v,1.12)};
  const pinho=(s,x,z,y,e=1)=>{põe(s,x,y+.3*e,z,.35*e,.7*e,.35*e,'#7a4f38');for(let i=0;i<3;i++)põe(s,x,y+(.9+i*.75)*e,z,(1.9-i*.6)*e,.8*e,(1.9-i*.6)*e,'#2c7a5c',.9+i*.12)};
  const flor=(s,x,z,y)=>{põe(s,x,y+.2,z,.1,.45,.1,'#3f9b49');põe(s,x,y+.5,z,.34,.28,.34,['#ffd23f','#ff7f9f','#fff','#b08bff','#ff9a4d'][r()*5|0])};
  const casa=(s,x,z,y)=>{const c=['#fff0d2','#ffd9a8','#bfe3ff','#ffc4bd'][r()*4|0],t=['#e0483b','#3a6fd8','#c9662c'][r()*3|0];põe(s,x,y+1,z,2.6,2,2.4,c);for(let i=0;i<3;i++)põe(s,x,y+2.25+i*.5,z,3-i*.9,.5,2.8-i*.3,t,1-i*.06);acende(s,x-.6,y+1.2,z+1.2,.55,.6,.12,'#ffe48a');põe(s,x+.6,y+.65,z+1.2,.6,1.3,.12,'#8a5a3c')};
  const predio=(s,x,z,y)=>{const a=3+(r()*5|0),c=['#5b6fb0','#7a62b8','#4b87a8','#a8628c'][r()*4|0];for(let i=0;i<a;i++){põe(s,x,y+.6+i*1.2,z,2.8,1.2,2.6,c,.9+i*.05);for(const d of[-.8,0,.8])if(r()>.3)acende(s,x+d,y+.65+i*1.2,z+1.3,.45,.55,.1,r()>.2?'#ffe48a':'#8fe4ff')}põe(s,x,y+a*1.2+.3,z,.25,.9,.25,'#dfe6ff')};
  const ZONA=s=>{const k=s/FIM;return k<.16?0:k<.34?1:k<.5?2:k<.72?3:4};
  const VERDE=[['#8ed06a','#7fc763'],['#5fb35a','#55a855'],['#8fd07a','#f2dca0'],['#9bd072','#8cc76a'],['#7f8fc0','#7484b6']];
  for(let st=-16;st<FM;st+=2){const z0=ZONA(st),w=15+Math.round(3*Math.sin(st*.13)+2*Math.sin(st*.37)),cx=Math.round(X(st)/2)*2;
    for(let x=-w;x<=w;x+=2){const d=Math.abs(cx+x-X(st)),l=Math.sign(cx+x-X(st)),agua=z0===2&&d>7&&l>0,mt=d>9?Math.max(0,Math.round(((d-8)*.22+1.4*Math.sin(st*.3+x*.5))*2)/2):0,y=Y(st)+(agua?-.55:mt),bx=cx+x,pz=-st;
      põe(st,bx,y-.5,pz,2,1,2,agua?'#3fb4e8':d<2.1?'#e8cf9a':VERDE[z0][(st/2+x/2)&1],.94+r()*.1);
      if(mt>.9)põe(st,bx,y-1.5,pz,2,1.2,2,'#9a6a46',.9+r()*.2);if(Math.abs(x)>w-3)põe(st,bx,y-1.7-r(),pz,2,1.6,2,'#8a5a3c',.85+r()*.25);
      if(st>FIM+6&&d<9)continue;
      if(agua){if(r()<.07&&d>9){põe(st,bx,y+.15,pz,1.9,.5,.8,'#c9662c');põe(st,bx,y+1.2,pz,.12,1.7,.12,'#fff');põe(st,bx+.45,y+1.3,pz,.8,1.1,.1,['#fff','#ffd23f','#ff7f6a'][r()*3|0])}continue}
      const q=r();if(d<5.6){if(d>2.2&&q<.16)flor(st,bx+(r()-.5),pz+(r()-.5),y);continue}
      if(z0===0){if(q<.28)flor(st,bx,pz,y);else if(q<.36)arv(st,bx,pz,y,.8+r()*.4)}
      else if(z0===1){if(q<.36)(r()<.6?pinho:arv)(st,bx,pz,y,.85+r()*.6)}
      else if(z0===2){if(q<.12)arv(st,bx,pz,y,.9);else if(q<.3)flor(st,bx,pz,y)}
      else if(z0===3){if(q<.13&&d>7)casa(st,bx,pz,y);else if(q<.22)arv(st,bx,pz,y,.8);else if(q<.34)flor(st,bx,pz,y)}
      else if(q<.2&&d>7)predio(st,bx,pz,y);else if(q<.27)arv(st,bx,pz,y,.7)}}
  for(let t=-16;t<FIM+12;t+=.9){const a=RUMO(t),y=Y(t)+.06;põe(t,X(t),y,-t,2.1,.14,.34,'#8a5a3c',.9+r()*.2,a);for(const d of[-.7,.7]){const q=lado(t,d);põe(t,q[0],y+.14,q[1],.14,.16,1.02,'#cfd8e6',1,a)}}
  const postes=[];for(let t=4;t<FIM;t+=9.2)for(const d of[-1.75]){const q=lado(t,d),y=Y(t);põe(t,q[0],y+.9,q[1],.14,1.8,.14,'#3b4a72');acende(t,q[0],y+1.95,q[1],.4,.42,.4,'#ffe9a0')}
  APPS.forEach(p=>{const a=AR[p.a],q=lado(p.s,p.lado*3.35);p.px=q[0];p.pz=q[1];p.py=Y(p.s)+.55;põe(p.s,q[0],p.py-.35,q[1],2.7,.66,2,a.c);põe(p.s,q[0],p.py-.06,q[1],2.8,.14,2.1,a.l,1.1);const c=lado(p.s,p.lado*1.5);põe(p.s,c[0],Y(p.s)+.12,c[1],1,.2,1.4,'#fff3d6')});
  TRE.forEach(t=>{t.m=[blocos(t.b,chao)];if(t.l.length){t.m.push(blocos(t.l,luz,false))}S.add(...t.m)});

  /* portais dos meses */
  const F={S:'0111110000011100000111110',E:'1111110000111101000011111',T:'1111100100001000010000100',M:'1000111011101011000110001',A:'0111010001111111000110001',R:'1111010001111101001010001',G:'0111110000100111000101111',O:'0111010001100011000101110',U:'1000110001100011000101110',N:'1000111001101011001110001',V:'1000110001100010101000100',D:'1111010001100011000111110',Z:'1111100010001000100011111',J:'0011100010000101001001100',I:'0111000100001000010001110',L:'1000010000100001000011111',B:'1111010001111101000111110',F:'1111110000111101000010000','2':'1111000001011101000011111','0':'0111010011101011100101110','7':'1111100010001000100001000'};
  const GP=PORTAIS.map((p,k)=>{const g=new T.Group(),B=[],n=p.t.length*6-1,u=p.fim?.34:.3;B.push([-2.35,1.65,0,.5,3.3,.5,'#3b4a72'],[2.35,1.65,0,.5,3.3,.5,'#3b4a72'],[0,3.4,0,6.6,.34,.6,'#26305c']);
    [...p.t].forEach((c,j)=>{for(let i=0;i<25;i++)if(F[c]?.[i]==='1')B.push([(j*6+i%5-(n-1)/2)*u,3.68+(4-(i/5|0)+.5)*u,0,u,u,.5,p.fim?['#ffd23f','#ff7f6a','#6fe0c8','#8fb4ff'][j]:'#ffd23f'])});
    g.add(blocos(B));g.position.set(X(p.s),Y(p.s),-p.s);g.rotation.y=RUMO(p.s);S.add(g);p.k=0;return g});

  /* apps */
  const N=22,U=.1;
  const IC=APPS.map(p=>{const g=new T.Group(),v=[],t=p.i.s,co={};for(let k=0;k<N;k++)for(const c of[t[k],t[k*N],t[k*N+N-1],t[N*N-1-k]])if(c!=='.')co[c]=(co[c]||0)+1;
    const fu=Object.keys(co).sort((a,b)=>co[b]-co[a])[0],bg=fu&&new T.Color('#'+p.i.p[fu.charCodeAt(0)-97]);
    for(let k=0;k<N*N;k++){const c=t[k];if(c==='.')continue;const cor=new T.Color('#'+p.i.p[c.charCodeAt(0)-97]),d=bg?Math.abs(cor.r-bg.r)+Math.abs(cor.g-bg.g)+Math.abs(cor.b-bg.b):0;v.push({x:(k%N-10.5)*U,y:(10.5-(k/N|0))*U+1.36,z:d<.12?.42:.62,cor,d:Math.hypot(k%N-10.5,(k/N|0)-10.5),r:Math.random()})}
    const I=new T.InstancedMesh(cubo,mat,v.length);v.forEach((o,i)=>I.setColorAt(i,o.cor));I.castShadow=I.receiveShadow=true;I.frustumCulled=false;
    const pe=blocos([[-.45,.1,.12,.42,.2,.62,'#26305c'],[.45,.1,.12,.42,.2,.62,'#26305c']]),corpo=new T.Group();corpo.add(I);g.add(corpo,pe);g.position.set(p.px,p.py,p.pz);g.visible=false;S.add(g);
    return{g,corpo,pe,I,v,p,t0:-9,monta:null,fase:Math.random()*6.3,gira:0,mexe:true,e:1,yaw:-p.lado*.22+RUMO(p.s)*.5}});
  function pinta(o,k,w){o.v.forEach((q,i)=>{const e=lim(k*1.35-q.r*.5,0,1),f=1-Math.pow(1-e,3),z=1-f,on=w?Math.max(0,Math.sin(w*7-q.d*.55))*(1-w)*.3:0,t=U*.97*(.15+.85*f);
      M.compose(P.set(q.x*(1+z*2.6)+Math.sin(q.r*40)*z*1.4,q.y+z*(q.r*4-.8),q.z/2-.2+z*(q.r*4-1)+on),Q.identity(),E.set(t,t,q.z*(.2+.8*f)));o.I.setMatrixAt(i,M)});o.I.instanceMatrix.needsUpdate=true}

  /* trem */
  const roda=(x,z)=>[x,.34,z,.18,.62,.62,'#26305c'],locom=blocos([[0,.62,0,1.3,.3,2.5,'#26305c'],[0,1.12,-.35,.95,.85,1.6,'#e0483b'],[0,1.5,.8,1.2,1.5,.95,'#e0483b',1.08],[0,2.35,.8,1.5,.22,1.25,'#ffd23f'],[0,1.75,.31,.8,.5,.1,'#bfe9ff'],[0,1.75,-.75,.36,.6,.36,'#26305c'],[0,2.1,-.75,.5,.2,.5,'#ffd23f'],[0,1.15,-1.2,.45,.42,.14,'#fff3b0'],[0,.45,-1.4,1.1,.3,.3,'#ffd23f'],...[-.8,0,.8].flatMap(z=>[roda(-.62,z),roda(.62,z)])]);
  const vagao=(c,b)=>blocos([[0,.62,0,1.3,.26,1.8,'#26305c'],[0,1,0,1.35,.6,1.75,c],[0,.6,-1.15,.2,.16,.6,'#26305c'],...b.map((k,i)=>[(i%2-.5)*.6,1.45+(i>3?.45:0),(i%4<2?-.45:.45)*(i>3?.5:1),.52,.5,.52,k]),roda(-.62,-.5),roda(.62,-.5),roda(-.62,.5),roda(.62,.5)]);
  const TREM=[[locom,0],[vagao('#3a6fd8',AREAS.map(a=>a.l)),2.55],[vagao('#2fa58c',AREAS.map(a=>a.c).reverse()),4.75]];TREM.forEach(t=>S.add(t[0]));
  const FU=18,fumo=blocos(Array(FU).fill([0,-99,0,.5,.5,.5,'#ffffff']),dobra(new T.MeshStandardMaterial({roughness:1,emissive:'#9fb4d8',emissiveIntensity:.35})),false),fm=Array.from({length:FU},()=>({v:9}));S.add(fumo);let prox=0;

  /* céu: nuvens, balões, moinhos, estrelas e fogos */
  const branco=dobra(new T.MeshStandardMaterial({roughness:1,emissive:'#bcdcff',emissiveIntensity:.25})),nuv=[];
  for(let i=0;i<10;i++){const B=[];for(let j=0;j<9;j++)B.push([(j%5-2)*1.1+r()*.5,(j>4?.8:0)+r()*.2,r()*1.4,1.5,1.1,1.6,'#fff']);const m=blocos(B,branco,false);m.userData={x:(r()-.5)*60,v:.25+r()*.5,y:i%3?9+r()*7:-7-r()*3,s:i/10*70};nuv.push(m);S.add(m)}
  const bal=[];for(let t=26,i=0;t<FIM-10;t+=47,i++){const a=AREAS[i%6],B=[];for(let y=0;y<5;y++){const w=[1.5,2.5,3,2.6,1.6][y];for(let x=0;x<3;x++)B.push([(x-1)*w/3,2+y*.72,0,w/3,.72,w,x%2?'#fff3d6':a.l])}B.push([0,.35,0,.8,.6,.8,'#8a5a3c'],[-.3,1.15,0,.06,1.1,.06,'#5b3a28'],[.3,1.15,0,.06,1.1,.06,'#5b3a28']);const m=blocos(B),d=(i%2?1:-1)*(9+r()*3);m.userData={x:X(t)+d,y:8+r()*3,z:-t,f:r()*6};bal.push(m);S.add(m)}
  const moi=[];for(const [t,d] of[[20,-9],[46,10],[FIM*.58,-10.5]]){const q=lado(t,d),y=Y(t)+1,g=new T.Group(),pa=new T.Group();g.add(blocos([[0,1.2,0,2,2.6,2,'#fff0d2'],[0,3.1,0,1.6,1.4,1.6,'#ffe0b0'],[0,4.1,0,1.9,.6,1.9,'#e0483b']]));pa.add(blocos([[0,0,0,.4,.4,.5,'#8a5a3c'],[0,1.5,0,.6,2.2,.12,'#fff'],[0,-1.5,0,.6,2.2,.12,'#fff'],[1.5,0,0,2.2,.6,.12,'#fff'],[-1.5,0,0,2.2,.6,.12,'#fff']]));pa.position.set(0,3.4,1.1);g.add(pa);g.position.set(q[0],y,q[1]);g.userData={pa,s:t};moi.push(g);S.add(g)}
  const est=blocos(Array.from({length:90},()=>{const a=(r()-.5)*2.2,e=r();return[Math.sin(a)*110,8+e*62,-Math.cos(a)*110,.5,.5,.5,r()>.3?'#ffffff':'#ffe48a',.5+r()*.5]}),new T.MeshBasicMaterial({transparent:true,opacity:0,fog:false}),false);S.add(est);
  const NF=40,fog=Array.from({length:5},(_,i)=>{const m=blocos(Array.from({length:NF},()=>[0,-99,0,.3,.3,.3,'#fff']),brilho,false);m.userData={t:-i*.5,n:-1};S.add(m);return m}),dir=Array.from({length:NF},(_,i)=>{const y=1-2*(i+.5)/NF,q=Math.sqrt(1-y*y);return new T.Vector3(Math.cos(i*2.4)*q,y,Math.sin(i*2.4)*q)});

  /* hora do dia conforme o avanço */
  const CEU=[[0,'#8fc4ff','#ffdcc4','#fff0dc',1.9,2.7,0],[.22,'#3fb2f2','#d6f2ff','#fff6e0',2,3.1,0],[.48,'#58b6ee','#fff0c0','#ffeec4',1.9,3.1,0],[.64,'#f0885c','#ffd88c','#ffc890',1.7,2.9,0],[.78,'#4c3c92','#f2918c','#ffb0a0',1.45,2.1,.55],[.92,'#101848','#54408e','#b9c6ff',1.35,1.7,1],[1,'#0c1240','#4a3a8a','#b9c6ff',1.35,1.7,1]].map(c=>[c[0],new T.Color(c[1]),new T.Color(c[2]),new T.Color(c[3]),c[4],c[5],c[6]]);
  const c1=new T.Color(),c2=new T.Color();let ceuK=-1,noite=0;
  function ceu(k){if(Math.abs(k-ceuK)<.002)return;ceuK=k;let i=0;while(i<CEU.length-2&&k>CEU[i+1][0])i++;const a=CEU[i],b=CEU[i+1],f=lim((k-a[0])/(b[0]-a[0]),0,1),st=document.body.style;
    st.setProperty('--s1','#'+c1.lerpColors(a[1],b[1],f).getHexString());st.setProperty('--s2','#'+c2.lerpColors(a[2],b[2],f).getHexString());sol.color.lerpColors(a[3],b[3],f);hemi.intensity=mix(a[4],b[4],f);sol.intensity=mix(a[5],b[5],f);noite=mix(a[6],b[6],f);hemi.color.set('#eaf6ff').lerp(c1.set('#a9b6ff'),noite);luz.color.setScalar(mix(.55,1.9,noite));est.material.opacity=noite;est.visible=noite>.02;document.body.classList.toggle('noite',noite>.3)}

  let vw=1,vh=1,t=0,ant=0,arr=null,lento=0,dpr=Math.min(devicePixelRatio||1,2),vS=0,off=0,offY=0,pronto=false;const cp=new T.Vector3(),co=new T.Vector3(),ap=new T.Vector3(),ao=new T.Vector3(),RA=new T.Vector3();
  const px=(x,y,z)=>{RA.set(x,y,z).applyMatrix4(cam.matrixWorldInverse);const d=-RA.z;RA.y-=CURVA*d*d;RA.applyMatrix4(cam.projectionMatrix);return[(RA.x+1)*vw/2,(1-RA.y)*vh/2,d]};
  function quadro(dt){t+=dt;const b=calmo.matches?0:1,celular=vw<=760;
    // viagem
    quieto=Math.max(0,quieto-dt);if(tocando&&!quieto&&!app&&!document.hidden){const n=filtro&&foco&&!serve(foco)?3:1;alvo=Math.min(FIM,alvo+dt*2.5*n);if(alvo>=FIM&&tocando){tocando=false;botao()}}
    const s0=s;s=b?mix(s,alvo,1-Math.exp(-dt*(Math.abs(alvo-s)>40?2:3.4))):alvo;vS=dt?(s-s0)/dt:0;uS.value=s;ceu(lim(s/FIM,0,1));
    if(document.activeElement!==tempo||Math.abs(tempo.value-alvo)>.3)tempo.value=alvo;
    if(!app&&!quieto||!app&&Math.abs(alvo-s)>.5){let m=null,d=2.9;for(const p of APPS)if(serve(p)&&Math.abs(p.s-s-4.8)<d){d=Math.abs(p.s-s-4.8);m=p}if(s<4)m=null;if((m!==foco||!m)&&!(quieto>3.4&&m===null))destaca(m)}
    // câmera
    if(app){const d=celular?7.6:8.4;ap.set(app.px+Math.sin(t*.35)*.9*b,app.py+2.9,app.pz+d);ao.set(app.px,app.py+1.25,app.pz)}
    else{const re=celular?14.5:11.5;ap.set(X(s-re)*.55+X(s)*.45+Math.sin(t*.22)*.5*b,Y(s)+(celular?8.6:7.2)+Math.sin(t*.4)*.15*b,-s+re);ao.set(X(s+7)*.75+X(s)*.25,Y(s+6)+.9,-s-(celular?5.5:6.5))}
    const k=pronto&&b?1-Math.exp(-dt*(app?3.6:4.2)):1;cp.lerp(ap,k);co.lerp(ao,k);pronto=true;
    const ox=app&&!celular?Math.min(430,vw*.44)/2+8:0,oy=app?(celular?vh*.3:0):vh*(celular?.1:.09);off=mix(off,ox,k);offY=mix(offY,oy,k);cam.setViewOffset(vw,vh,off,offY,vw,vh);cam.position.copy(cp);cam.lookAt(co);cam.updateMatrixWorld();
    sol.target.position.set(X(s+4),0,-s-4);sol.position.set(X(s+4)-16,26,-s+14);
    TRE.forEach(q=>{const v=q.a<s+50&&q.a+TR>s-19;q.m.forEach(m=>m.visible=v)});
    GP.forEach((g,i)=>{const p=PORTAIS[i],a=p.s-s,v=a>-.5&&a<34&&!PORTAIS.some(o=>o.s-s>-.5&&o.s<p.s)&&!(app&&a<(app.s-s)+1);p.k=mix(p.k,v?1:0,b?1-Math.exp(-dt*(v?5:11)):1);g.visible=p.k>.04;const z=p.k*(1+Math.sin(p.k*Math.PI)*.2);g.scale.set(z,z,z)});
    // trem
    for(const [m,d] of TREM){const q=s-d+1,v=Math.abs(vS);m.position.set(X(q),Y(q)+.18+Math.abs(Math.sin(t*(6+v)+d))*.035*Math.min(1,v)*b,-q);m.rotation.y=RUMO(q);m.rotation.x=(Y(q+.5)-Y(q-.5));m.rotation.z=Math.sin(t*9+d)*.012*Math.min(1,v)*b}
    prox-=dt*(.5+Math.min(3,Math.abs(vS)));if(prox<0&&b){prox=.55;const f=fm.reduce((a,c)=>c.v>a.v?c:a);f.v=0;const q=s+1.75;f.x=X(q);f.y=Y(q)+2.6;f.z=-q;f.d=(Math.random()-.5)*.6}
    fm.forEach((f,i)=>{f.v+=dt;const k=f.v/2.6,z=k<1?Math.sin(Math.min(1,k*1.15)*Math.PI)*(.3+k*.4):0;M.compose(P.set(f.x+(f.d-1)*f.v*1.1,f.y+f.v*1.9,f.z+f.v*.7),Q.setFromAxisAngle(EY,f.v*1.4),E.setScalar(Math.max(.0001,z)));fumo.setMatrixAt(i,M)});fumo.instanceMatrix.needsUpdate=true;
    // apps
    IC.forEach((o,i)=>{const p=o.p,a=p.s-s,v=a>-9&&a<40&&!(app&&app!==p&&p.s<app.s-5.5);o.g.visible=v;if(!v){if(a>40||a<-9)o.monta=null;return}
      if(o.monta===null&&a<33)o.monta=t;const m=o.monta===null?-1:b?(t-o.monta)/1.15:9;if(m<0){o.g.visible=false;return}
      const w=t-o.t0;let y=Math.max(0,Math.sin(t*2.1+o.fase))*.07*b,q=1+Math.sin(t*4.2+o.fase)*.012*b,ry=Math.sin(t*.7+o.fase)*.1*b;
      if(w<1.1&&b){if(w<.14)q=1-w/.14*.2;else if(w<.72){const k=(w-.14)/.58;y=Math.sin(k*Math.PI)*1.1;q=1+Math.sin(k*Math.PI)*.12;ry=k*Math.PI*2}else q=1-Math.sin((w-.72)/.38*Math.PI)*.16}
      if(app===p)ry+=o.gira+(arr?0:Math.sin(t*.8)*.25*b);else o.gira*=.9;
      o.e=mix(o.e,serve(p)?1:.42,b?1-Math.exp(-dt*6):1);o.g.scale.setScalar(o.e);o.g.rotation.y=app===p?0:o.yaw;
      o.corpo.position.y=y;o.corpo.scale.set(1/Math.sqrt(q),q,1/Math.sqrt(q));o.corpo.rotation.y=ry;o.pe.position.y=y*.8;o.pe.rotation.y=ry;o.pe.visible=m>.8;
      if(m<1.3||w<1&&b){pinta(o,m,w<1?w:0);o.mexe=true}else if(o.mexe){pinta(o,9,0);o.mexe=false}});
    // céu vivo
    for(const n of nuv){const u=n.userData;u.x+=u.v*dt*b;if(u.x>38)u.x=-38;const z=((u.s-s*.85)%70+70)%70;n.position.set(X(s)+u.x,Y(s)+u.y,-s-z+4);n.visible=!(u.y>0&&z<14)&&!app}
    for(const n of bal){const u=n.userData;n.visible=-u.z-s<52&&-u.z-s>-6&&!app;n.position.set(u.x+Math.sin(t*.3+u.f)*.8*b,u.y+Math.sin(t*.6+u.f)*.5*b,u.z);n.rotation.y=t*.2*b+u.f}
    for(const n of moi){n.visible=n.userData.s-s<46&&n.userData.s-s>-14;n.userData.pa.rotation.z=t*.9*b}
    est.position.set(cp.x,0,cp.z);
    const festa=s>FIM-26&&!app;fog.forEach((m,i)=>{const u=m.userData;m.visible=festa;if(!festa)return;u.t+=dt;const n=Math.floor(u.t/2.5),k=b?(u.t/2.5)-n:.35;if(n!==u.n){u.n=n;u.x=X(FIM)+(Math.sin(n*7.3+i*2.1))*9;u.y=Y(FIM)+6+Math.abs(Math.sin(n*3.1+i))*4.5;u.c=['#ffd23f','#ff7f9f','#6fe0c8','#8fb4ff','#ff9a4d'][(n+i+5)%5];for(let j=0;j<NF;j++)m.setColorAt(j,C.set(j%4?u.c:'#ffffff'));m.instanceColor.needsUpdate=true}
      const sobe=lim(k/.3,0,1),ab=lim((k-.3)/.7,0,1),rr=(1-Math.pow(1-ab,3))*4.4;for(let j=0;j<NF;j++){const d=dir[j];M.compose(P.set(u.x+d.x*rr,mix(Y(FIM)+1,u.y,1-(1-sobe)**2)+d.y*rr-ab*ab*2.4,-FIM-13+d.z*rr),Q.identity(),E.setScalar(ab?Math.max(.001,.34*(1-ab**2)):j<3?.3:.001));m.setMatrixAt(j,M)}m.instanceMatrix.needsUpdate=true});
    R.render(S,cam);rotulos()}
  let mesAnt=-1;
  function rotulos(){if(app)return;const pe=$('#pe').offsetTop;APPS.forEach((p,i)=>{const a=p.s-s,el=BT[i],o=IC[i],v=a>-3.5&&a<19&&serve(p)&&o.g.visible;if(!v){if(!el.hidden)el.hidden=true;return}
      const A=px(p.px-1.25,p.py+2.6,p.pz),B=px(p.px+1.25,p.py-.55,p.pz+1);if(B[1]>pe+6||A[2]<2||B[0]<0||A[0]>vw){el.hidden=true;return}el.hidden=false;const me=vw<600?58:0,cx=lim((A[0]+B[0])/2,me,vw-me);el.style.transform=`translate(${cx-(B[0]-A[0])/2}px,${A[1]}px)`;el.style.width=(B[0]-A[0])+'px';el.style.height=Math.max(44,B[1]-A[1]+(pub?8:12))+'px';el.style.zIndex=Math.round(50-a)});
    const n=PORTAIS.filter(p=>!p.fim&&p.s<=s+5).length;if(n!==mesAnt){mesAnt=n;rotulosMes()}}
  function tam(){const q=$('main').getBoundingClientRect();vw=Math.max(1,q.width);vh=Math.max(1,q.height);R.setPixelRatio(dpr);R.setSize(vw,vh,false);cam.fov=vw/vh<.75?57:42;cam.aspect=vw/vh;cam.updateProjectionMatrix();mesAnt=-1}
  const obs=new ResizeObserver(tam);obs.observe($('main'));tam();
  // arrastar, roda do mouse e toque movem o tempo
  let pt=null;cv.addEventListener('pointerdown',e=>{pt={x:e.clientX,y:e.clientY,a:alvo,m:0};arr=e.clientX;cv.setPointerCapture(e.pointerId)});
  cv.addEventListener('pointermove',e=>{if(!pt)return;pt.m=Math.max(pt.m,Math.hypot(e.clientX-pt.x,e.clientY-pt.y));if(app){IC[APPS.indexOf(app)].gira+=(e.clientX-arr)*.012;arr=e.clientX}else vai(pt.a+((e.clientY-pt.y)*.055-(e.clientX-pt.x)*.045))});
  for(const f of['pointerup','pointercancel'])cv.addEventListener(f,()=>{if(pt&&pt.m<6&&f==='pointerup'&&app)mundo.pula(app);pt=arr=null});
  $('main').addEventListener('wheel',e=>{e.preventDefault();if(!app)vai(alvo+(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*(e.deltaMode?.6:.022))},{passive:false});
  function laco(ms){const dt=Math.min(.05,(ms-ant)/1000||0);if(ant&&ms-ant>45){if(++lento>40&&dpr>1){dpr=Math.max(1,dpr*.7);lento=0;tam()}}ant=ms;quadro(dt)}
  if(!window.__TESTE)R.setAnimationLoop(laco);
  cv.addEventListener('webglcontextlost',()=>{R.setAnimationLoop(null);plano()});
  return{quadro,info:()=>R.info.render.triangles,pula(p){const o=IC[APPS.indexOf(p)];if(t-o.t0>1)o.t0=t},monta(p){const o=IC[APPS.indexOf(p)];o.monta=t;o.gira=0;o.t0=-9}}
}
botao();fala(null);rotulosMes();
const h0=decodeURIComponent(location.hash.slice(1));
try{mundo=criaMundo()}catch(e){console.error(e);plano()}
if(AR[h0])filtra(h0);
window.__m={get mundo(){return mundo},abreApp,fechaApp,filtra,metodo,pos(v){s=alvo=v;quieto=0},get s(){return s},info:()=>mundo.info(),FIM};
