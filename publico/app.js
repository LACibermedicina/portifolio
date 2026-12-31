import * as T from './three.module.min.js';
const {AREAS,APPS}=window,$=s=>document.querySelector(s),pub=APPS[0].c===undefined;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const calmo=matchMedia('(prefers-reduced-motion:reduce)');
AREAS.forEach(a=>{a.apps=APPS.filter(p=>p.a===a.id);a.c1={saude:'Saúde',formacao:'Formação',aprender:'Aprender',musica:'Música',negocios:'Negócios',engenharia:'Engenharia'}[a.id];if(!pub)a.p=Math.round(a.apps.reduce((s,p)=>s+p.c,0)/a.apps.length)});
const ESTAGIO=['Em planejamento','Protótipo ou demonstração','Funciona e segue em evolução','Pronto para uso'],EIXOS=['Produto','Infraestrutura','Usabilidade','Qualidade','Usuários'];
const CURTO={'Shop Telemedicina':'Shop Tele','Tele M3D Pro':'Tele M3D','CliniGraph 3D':'CliniGraph','lab.m3d.pro':'lab.m3d','Porteira Aberta':'Porteira','Contos & Contas':'Contos','TestForge AI':'TestForge','Médicos +Vagas':'+Vagas','Revalida INEP Prep':'Revalida INEP','MelodIA Orquestra':'MelodIA','Mobilidade multimodal':'Mobilidade','Wi-Fi Space Mapper':'Wi-Fi Mapper','Ágora filosófica':'Ágora','Ritmos do Mundo':'Ritmos'};
let area=null,app=null,foco=null;

/* ---------- ícones em 2D, para aparelhos sem 3D ---------- */
const sem3d=()=>document.body.classList.contains('sem3d');
function icone2d(p){const c=document.createElement('canvas'),u=8,x=c.getContext('2d');c.width=c.height=22*u+10;c.setAttribute('aria-hidden','true');if(!x)return c;
  for(const [d,k] of[[8,.45],[0,1]])for(let i=0;i<484;i++){const ch=p.i.s[i];if(ch==='.')continue;const X=i%22*u+d,Y=(i/22|0)*u+d;x.fillStyle='#'+p.i.p[ch.charCodeAt(0)-97];x.fillRect(X,Y,u,u);
    if(k<1){x.fillStyle='#0007';x.fillRect(X,Y,u,u)}else{x.fillStyle='#fff3';x.fillRect(X,Y,u,1.5);x.fillRect(X,Y,1.5,u);x.fillStyle='#0002';x.fillRect(X,Y+u-1.5,u,1.5);x.fillRect(X+u-1.5,Y,1.5,u)}}
  return c}
function icones2d(){if(!sem3d())return;document.querySelectorAll('#apps button').forEach((b,i)=>b.querySelector('canvas')||b.prepend(icone2d(area.apps[i])));
  document.querySelectorAll('#ilhas button').forEach((b,k)=>{if(b.querySelector('canvas'))return;const d=document.createElement('div');d.className='mini';AREAS[k].apps.slice(0,6).forEach(p=>d.append(icone2d(p)));b.prepend(d)});
  if(app&&!$('#quadro canvas'))$('#quadro .t').before(icone2d(app))}

/* ---------- interface ---------- */
$('#nav').innerHTML='<button data-a="">Mapa</button>'+AREAS.map(a=>`<button data-a="${a.id}">${a.c1}</button>`).join('')+(pub?'':'<button data-m>Conclusão</button>');
$('#ilhas').innerHTML=AREAS.map(a=>`<button data-a="${a.id}"><span><b class="lg">${a.n}</b><b class="ct" aria-hidden="true">${a.c1}</b><small>${a.apps.length} apps${pub?'':` · ${a.p}%`}</small></span></button>`).join('');
$('#lista').innerHTML=APPS.map(p=>`<option value="${esc(p.n)}">`).join('');
const DICA='Escolha uma ilha. Cada bloco é um app.';
function fala(p){$('#fala').innerHTML=p?`<p><b>${esc(p.n)}</b><br>${esc(p.t)}</p>`:`<p>${area?'Aponte para um app e veja o que ele faz. Toque para abrir o quadro.':DICA}</p>`}
function abreArea(id,semHash){fechaApp(true);area=AREAS.find(a=>a.id===id)||null;foco=null;
  document.querySelectorAll('#nav [data-a]').forEach(b=>b.dataset.a===(area?.id||'')?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));
  document.body.style.setProperty('--c',area?.c||'#2a5be8');document.body.style.setProperty('--l',area?.l||'#6f97ff');
  $('#ilhas').hidden=!!area;$('#apps').hidden=!area;
  $('#apps').innerHTML=area?area.apps.map((p,i)=>`<button data-i="${i}" aria-label="${esc(p.n+(pub?'':', '+p.c+'% concluído')+'. '+p.t)}"><span>${esc(CURTO[p.n]||p.n)}${pub?'':`<i style="--p:${p.c}%"></i>`}</span></button>`).join(''):'';
  icones2d();fala();mundo?.vai();if(!semHash)history.replaceState(null,'',area?'#'+area.id:'#mapa')}
function abreApp(p){if(area?.id!==p.a)abreArea(p.a);app=p;foco=p;const L=area.apps,q=$('#quadro');
  const link=p.u?`<a class="bt" href="${p.u}">${p.cl?(p.e?'Abrir no Claude':'Abrir o plano'):'Abrir o app'}</a>`:`<p>${p.off?`O endereço ${p.off} não abre com segurança hoje.`:'Ainda sem endereço público.'}</p>`;
  q.innerHTML=`<header><div><p class="area">${area.n}</p><h2 id="qn" tabindex="-1">${esc(p.n)}</h2></div><button class="x" data-x aria-label="Fechar quadro">✕</button></header>
  <p class="t">${esc(p.t)}</p><ul>${p.f.map(f=>`<li>${esc(f)}</li>`).join('')}</ul>
  ${pub?'':`<div class="conc"><b>${p.c}%</b><span>${ESTAGIO[p.e]}</span><div class="eixos">${p.k.map((k,i)=>`<div><span>${EIXOS[i]}</span><i style="--p:${k}%"></i><em>${k}%</em></div>`).join('')}</div></div><p class="prox"><b>Próximo passo</b>${esc(p.x)}</p>`}
  <div class="pe">${link}<button class="bt" data-d="-1" aria-label="App anterior">◀</button><button class="bt" data-d="1" aria-label="Próximo app">▶</button></div>`;
  q.hidden=false;document.body.classList.add('aberto');q.scrollTop=0;$('#fala').hidden=true;$('#apps').hidden=true;$('#qn').focus({preventScroll:true});icones2d();mundo?.vai(true)}
function fechaApp(mudo){if(!app)return;const i=area.apps.indexOf(app);app=null;foco=null;$('#quadro').hidden=true;document.body.classList.remove('aberto');$('#fala').hidden=false;$('#apps').hidden=false;
  if(!mudo){fala();mundo?.vai();$(`#apps [data-i="${i}"]`)?.focus({preventScroll:true})}}
addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if('m' in d)return metodo();if('x' in d)return b.closest('dialog')?b.closest('dialog').close():fechaApp();
  if(d.d){const L=area.apps;return abreApp(L[(L.indexOf(app)+ +d.d+L.length)%L.length])}
  if(d.i!==undefined)return abreApp(area.apps[d.i]);if(d.a!==undefined)abreArea(d.a)});
for(const ev of['pointerover','focusin'])$('#apps').addEventListener(ev,e=>{const b=e.target.closest('button');if(!b)return;const p=area.apps[b.dataset.i];if(foco!==p){foco=p;fala(p);mundo?.pula(p)}});
for(const ev of['pointerover','focusin'])$('#ilhas').addEventListener(ev,e=>{const b=e.target.closest('button');if(b)mundo?.ilha(b.dataset.a)});
$('#apps').addEventListener('pointerleave',()=>{foco=null;fala()});
addEventListener('keydown',e=>{if($('#metodo').open)return;if(e.key==='Escape')app?fechaApp():area&&abreArea('');
  if(app&&/^Arrow(Left|Right)$/.test(e.key)&&e.target.tagName!=='INPUT'){const L=area.apps;abreApp(L[(L.indexOf(app)+(e.key==='ArrowLeft'?-1:1)+L.length)%L.length])}});
const acha=()=>{const v=$('#q').value.trim().toLowerCase();return v&&(APPS.find(p=>p.n.toLowerCase()===v))};
$('#q').addEventListener('input',()=>{const p=acha();if(p){$('#q').value='';abreApp(p)}});
$('#q').addEventListener('keydown',e=>{if(e.key!=='Enter')return;const v=e.target.value.trim().toLowerCase(),p=v&&APPS.find(p=>(p.n+' '+p.t).toLowerCase().includes(v));if(p){e.target.value='';abreApp(p)}else if(v)$('#fala').innerHTML=`<p>Nenhum app com “${esc(v)}”.</p>`});
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(h!==(area?.id||'mapa'))abreArea(h,true)});
function metodo(){const m=$('#metodo'),med=Math.round(APPS.reduce((s,p)=>s+p.c,0)/APPS.length),off=APPS.filter(p=>p.off);
  m.innerHTML=`<header><h2 id="mt">${med}% concluído, em média</h2><button class="x" data-x aria-label="Fechar">✕</button></header>
  <p>O teto hoje é 85%: nenhum projeto informou usuários ativos, então esses 15 pontos contam zero.</p>
  <table><tr><th>Eixo</th><th>O que conta</th><th>Peso</th></tr>
  <tr><td>Produto</td><td>Estágio: plano, protótipo, em evolução ou pronto</td><td>25</td></tr>
  <tr><td>Infraestrutura</td><td>No ar com HTTPS, servidor e banco, publicação automática, cópia de segurança</td><td>20</td></tr>
  <tr><td>Usabilidade</td><td>Celular, acessibilidade, ajuda, idiomas, instalação</td><td>20</td></tr>
  <tr><td>Qualidade</td><td>Testes, verificação automática, proteção do servidor, privacidade</td><td>15</td></tr>
  <tr><td>Usuários</td><td>Contas (2), métricas (3) e usuários ativos (15)</td><td>20</td></tr></table>
  <p>O que não se aplica a um projeto sai da conta dele. A medição leu o código e testou os endereços em 31 de dezembro de 2026. O estágio do produto é uma avaliação feita a partir da documentação.</p>
  <h3>Resolver primeiro</h3><p>${off.map(p=>`<b>${esc(p.n)}</b> (${p.off})`).join(', ')} não abrem com segurança.</p>`;m.showModal()}
$('#metodo').addEventListener('click',e=>{if(e.target===e.currentTarget)e.target.close()});

/* ---------- mundo em voxel ---------- */
let mundo=null;
function criaMundo(){
  const cv=$('#cena'),R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});
  R.toneMapping=T.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
  const S=new T.Scene(),cam=new T.PerspectiveCamera(30,1,1,400);
  const hemi=new T.HemisphereLight('#e8f6ff','#ffcf9a',1.9),sol=new T.DirectionalLight('#fff1d6',3.1);S.add(hemi,sol,sol.target);
  sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);sol.shadow.radius=5;sol.shadow.bias=-.0004;sol.shadow.normalBias=.03;
  // cubo com quinas chanfradas
  const sh=new T.Shape(),h=.42;sh.moveTo(-h,-h);sh.lineTo(h,-h);sh.lineTo(h,h);sh.lineTo(-h,h);
  const cubo=new T.ExtrudeGeometry(sh,{depth:.84,bevelEnabled:true,bevelThickness:.07,bevelSize:.07,bevelSegments:1});cubo.center();cubo.scale(1.025,1.025,1.025);
  const mat=new T.MeshStandardMaterial({roughness:.48,metalness:0}),matChao=new T.MeshStandardMaterial({roughness:.8});
  const M=new T.Matrix4(),Q=new T.Quaternion(),P=new T.Vector3(),E=new T.Vector3(),C=new T.Color();
  const rnd=s=>()=>(s=(s*16807)%2147483647)/2147483647;
  function blocos(L,m=matChao){const I=new T.InstancedMesh(cubo,m,L.length);L.forEach((b,i)=>{M.compose(P.set(b[0],b[1],b[2]),Q.identity(),E.set(b[3],b[4],b[5]));I.setMatrixAt(i,M);I.setColorAt(i,C.set(b[6]).multiplyScalar(b[7]||1))});I.castShadow=I.receiveShadow=true;return I}
  const N=22,U=.1,CX=3.2,AL=3.1,PR=2.2,BA=1.7;
  function icone(p){const g=new T.Group(),v=[],s=p.i.s,cont={};
    for(let k=0;k<N;k++)for(const c of[s[k],s[k*N],s[k*N+N-1],s[N*N-1-k]])if(c!=='.')cont[c]=(cont[c]||0)+1;
    const fundo=Object.keys(cont).sort((a,b)=>cont[b]-cont[a])[0],bg=fundo&&C.set('#'+p.i.p[fundo.charCodeAt(0)-97]).clone();
    for(let k=0;k<N*N;k++){const c=s[k];if(c==='.')continue;const cor=new T.Color('#'+p.i.p[c.charCodeAt(0)-97]),d=bg?Math.abs(cor.r-bg.r)+Math.abs(cor.g-bg.g)+Math.abs(cor.b-bg.b):0,z=d<.12?.42:.62;
      v.push({x:(k%N-(N-1)/2)*U,y:((N-1)/2-(k/N|0))*U+1.36,z,cor,d:Math.hypot(k%N-10.5,(k/N|0)-10.5),r:Math.random()})}
    const I=new T.InstancedMesh(cubo,mat,v.length);v.forEach((o,i)=>I.setColorAt(i,o.cor));I.castShadow=I.receiveShadow=true;
    const pe=blocos([[-.45,.1,.12,.42,.2,.62,'#26305c'],[.45,.1,.12,.42,.2,.62,'#26305c']],mat);
    const corpo=new T.Group();corpo.add(I);g.add(corpo,pe);
    const o={g,corpo,pe,I,v,p,t0:-9,monta:-9,fase:Math.random()*6.3,gira:0,onda:false};pinta(o,9,0);return o}
  function pinta(o,k,w){o.v.forEach((q,i)=>{const e=k>=9?1:Math.min(1,Math.max(0,k*1.5-q.r*.5)),f=1-Math.pow(1-e,3),z=1-f,on=w?Math.max(0,Math.sin(w*7-q.d*.55))*Math.max(0,1-w)*.3:0;
      M.compose(P.set(q.x*(1+z*3)+z*(q.r-.5)*3,q.y+z*(q.r*3-.6),q.z/2-.2+z*(q.r*4-1)+on),Q.identity(),E.set(U*.97*(.2+.8*f),U*.97*(.2+.8*f),q.z));o.I.setMatrixAt(i,M)});o.I.instanceMatrix.needsUpdate=true;o.I.boundingSphere=null}
  const ILH=AREAS.map((a,k)=>{const g=new T.Group();S.add(g);const ic=a.apps.map(icone);ic.forEach(o=>g.add(o.g));return{a,g,k,ic,chao:null,cols:0,y:0}});
  function monta(I,cols){if(I.cols===cols)return;I.cols=cols;if(I.chao){I.g.remove(I.chao);I.chao.dispose()}
    const n=I.ic.length,rows=Math.ceil(n/cols),W=cols*CX+.8,L=[],r=rnd(77+I.k*31),u=.8;I.rows=rows;I.W=W;I.H=rows*AL;
    const nx=Math.round(W/u),ux=W/nx;
    for(let f=0;f<rows;f++){const top=f*AL,z0=-f*PR,nz=3,uz=PR/nz;
      for(let i=0;i<nx;i++){for(let j=0;j<nz;j++){const b=j===0;L.push([-W/2+(i+.5)*ux,top-.2,z0-(j+.5)*uz,ux,.4,uz,b?I.a.l:(i+j)%2?'#fff3d6':'#ffe9bd',.94+r()*.1])}
        const nh=f?3:2,ah=((f?AL:BA)-.4)/nh;for(let j=0;j<nh;j++)L.push([-W/2+(i+.5)*ux,top-.4-(j+.5)*ah,z0-uz/2,ux,ah,uz,I.a.c,.86+r()*.24])}}
    // base que afina, como ilha flutuante
    for(let y=0;y<4;y++){const e=1-y*.2,m=Math.round(nx*e),dz=rows*PR*e;for(let i=0;i<m;i++)for(let j=0;j<Math.max(1,Math.round(dz/1.6));j++)L.push([(i-(m-1)/2)*ux,-BA-.5-y,-rows*PR/2+(j-(Math.max(1,Math.round(dz/1.6))-1)/2)*1.6,ux,1,1.6,y?'#8a5a3c':'#5fbf57',.85+r()*.3])}
    // jardim nas pontas dos degraus
    for(let f=0;f<rows;f++)for(const s of[-1,1]){const x=s*(W/2-.28),z=-f*PR-PR+.5,y=f*AL;L.push([x,y+.25,z,.14,.5,.14,'#3f9b49']);L.push([x,y+.62,z,.4,.34,.4,r()>.5?'#ffd23f':I.a.l]);}
    I.chao=blocos(L);I.g.add(I.chao);
    I.ic.forEach((o,i)=>{const f=i/cols|0,na=Math.min(cols,n-f*cols);o.fx=((i%cols)-(na-1)/2)*CX;o.fy=f*AL;o.fz=-f*PR-PR/2+.05;o.g.position.set(o.fx,o.fy,o.fz)})}
  // nuvens
  const nuv=[];for(let i=0;i<9;i++){const r=rnd(9+i*97),L=[];for(let j=0;j<9;j++)L.push([(j%5-2)*1.1+r()*.5,(j>4?1:0)*.8+r()*.2,r()*1.4,1.5,1.1,1.6,'#ffffff']);const m=blocos(L,new T.MeshStandardMaterial({color:'#fff',roughness:1,emissive:'#bcdcff',emissiveIntensity:.25}));m.castShadow=m.receiveShadow=false;m.userData={x:(i/9-.5)*110,v:.3+r()*.5,y:(r()-.5)*56,z:-30-r()*20};nuv.push(m);S.add(m)}
  const DIR=new T.Vector3(0,Math.sin(.42),Math.cos(.42)),alvo=new T.Vector3(),pos=new T.Vector3(0,20,90),olho=new T.Vector3(),pA=pos.clone(),pB=pos.clone(),oA=olho.clone(),oB=olho.clone();
  let vw=1,vh=1,t=0,ini=1,dur=0,ant=0,destaque=null,sujo=true,arr=null,lento=0,dpr=Math.min(devicePixelRatio||1,2);
  const RA=new T.Vector3();
  function enquadra(pts,q){ // acha a câmera que põe os pontos dentro do retângulo q (px)
    alvo.copy(pts.reduce((s,p)=>s.add(p),new T.Vector3()).divideScalar(pts.length));let d=40;const c=new T.PerspectiveCamera(30,vw/vh,1,400);
    for(let k=0;k<14;k++){c.position.copy(alvo).addScaledVector(DIR,d);c.lookAt(alvo);c.updateMatrixWorld();let a=9,b=-9,e=9,f=-9;
      for(const p of pts){RA.copy(p).project(c);a=Math.min(a,RA.x);b=Math.max(b,RA.x);e=Math.min(e,RA.y);f=Math.max(f,RA.y)}
      const L=q[0]/vw*2-1,Ri=q[2]/vw*2-1,To=1-q[1]/vh*2,Bo=1-q[3]/vh*2,k1=Math.max((b-a)/(Ri-L),(f-e)/(To-Bo));
      const mh=Math.tan(Math.PI/12)*d,mw=mh*vw/vh;alvo.x+=((a+b)/2-(L+Ri)/2)*mw;RA.set(0,DIR.z,-DIR.y);alvo.addScaledVector(RA,((e+f)/2-(To+Bo)/2)*mh);d*=Math.min(2,Math.max(.5,k1))}
    return[alvo.clone().addScaledVector(DIR,d),alvo.clone()]}
  const cantos=(I,z=0)=>{const x=I.g.position.x,y=I.g.position.y,w=I.W/2;return[[-w,-BA-.6-z,0],[w,-BA-.6-z,0],[-w,I.H+.1,-I.rows*PR],[w,I.H+.1,-I.rows*PR]].map(p=>new T.Vector3(p[0]+x,p[1]+y,p[2]+I.g.position.z))};
  const largo=()=>vw>760;
  function vai(rapido){const I=area&&ILH.find(i=>i.a===area),fala=92;let v;
    if(!I){const c=vw>vh*1.05?3:2,col=c===3?5:4;let mw=0,mh=0;ILH.forEach(i=>{monta(i,col);mw=Math.max(mw,i.W);mh=Math.max(mh,i.H*.91+i.rows*PR*.41-1)});
      ILH.forEach((i,k)=>{i.g.visible=true;const r=k/c|0;i.bx=((k%c)-(c-1)/2)*(mw+3.5);i.by=-r*(mh+(c===3?6.5:6));i.g.position.set(i.bx,i.by,0)});
      v=enquadra(ILH.flatMap(i=>cantos(i,2.6)),[14,16,vw-14,vh-fala]);
    }else{const n=I.ic.length,W=vw-20,H=vh-fala-20;let best=1e9,bc=3;for(let c=2;c<=7;c++){const r=Math.ceil(n/c),k=Math.max((c*CX+.8)/W,(r*(AL*.91+PR*.41)+BA+.6)/H);if(k<best){best=k;bc=c}}monta(I,bc);
      ILH.forEach(i=>i.g.visible=i===I);
      if(app){const o=I.ic.find(o=>o.p===app),x=I.g.position.x+o.fx,y=I.g.position.y+o.fy,z=o.fz;const q=largo()?[30,70,vw-Math.min(430,vw*.44)-60,vh-90]:[30,14,vw-30,vh*.27];
        v=enquadra([[-1.5,-.3],[1.5,-.3],[-1.5,2.8],[1.5,2.8]].map(p=>new T.Vector3(x+p[0],y+p[1],z)),q);o.monta=t;o.gira=0}
      else v=enquadra(cantos(I),[10,10,vw-10,vh-fala])}
    pA.copy(pos);oA.copy(olho);[pB.x,pB.y,pB.z]=v[0].toArray();oB.copy(v[1]);dur=calmo.matches?0:rapido?.8:1.1;ini=t;sujo=true;
    const k=sol.shadow.camera;if(!I){sol.target.position.copy(v[1]);sol.position.copy(v[1]).add(RA.set(-30,50,50));k.left=k.bottom=-48;k.right=k.top=48;k.near=1;k.far=170;k.updateProjectionMatrix();return}const c=I.g.position;sol.target.position.set(c.x,c.y+I.H/2,-I.H/2);sol.position.copy(sol.target.position).add(RA.set(-9,16,16));const s=Math.max(I.W,I.H+I.rows*PR)*.62+1;k.left=k.bottom=-s;k.right=k.top=s;k.near=1;k.far=60;k.updateProjectionMatrix()}
  const px=(x,y,z)=>{RA.set(x,y,z).project(cam);return[(RA.x+1)*vw/2,(1-RA.y)*vh/2]};
  function rotulos(){if(!area)document.querySelectorAll('#ilhas button').forEach((b,k)=>{const I=ILH[k],a=px(I.bx-I.W/2,I.by+I.H,-I.rows*PR),c=px(I.bx+I.W/2,I.by-BA-2.9,0);b.style.cssText=`transform:translate(${a[0]}px,${a[1]}px);width:${c[0]-a[0]}px;height:${Math.max(44,c[1]-a[1]+18)}px`});
    else if(!app){const I=ILH.find(i=>i.a===area),x=I.g.position.x,y=I.g.position.y;document.querySelectorAll('#apps button').forEach((b,i)=>{const o=I.ic[i],a=px(x+o.fx-CX/2,y+o.fy+2.5,o.fz),c=px(x+o.fx+CX/2,y+o.fy-1.12,o.fz+PR/2);b.style.cssText=`transform:translate(${a[0]}px,${a[1]}px);width:${c[0]-a[0]}px;height:${c[1]-a[1]}px`})}}
  function quadro(dt){t+=dt;
    if(ini<=t){const k=dur?Math.min(1,(t-ini)/dur):1,e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;pos.lerpVectors(pA,pB,e);olho.lerpVectors(oA,oB,e);if(k>=1)ini=1e9}
    cam.position.copy(pos);if(!area&&!calmo.matches){cam.position.x+=Math.sin(t*.25)*1.2}cam.lookAt(olho);cam.updateMatrixWorld();
    for(const I of ILH){if(!I.g.visible)continue;if(!area)I.g.position.y=I.by+(calmo.matches?0:Math.sin(t*.8+I.k)*.18)+(destaque===I.a.id?.5:0);
      I.ic.forEach(o=>{const s=t-o.t0,m=t-o.monta,b=calmo.matches?0:1;let y=Math.max(0,Math.sin(t*2.1+o.fase))*.07*b,q=1+Math.sin(t*4.2+o.fase)*.012*b,ry=Math.sin(t*.7+o.fase)*.1*b;
        if(s<1.1&&b){if(s<.14)q=1-s/.14*.2;else if(s<.72){const k=(s-.14)/.58;y=Math.sin(k*Math.PI)*1.05;q=1+Math.sin(k*Math.PI)*.12;ry=k*Math.PI*2}else q=1-Math.sin((s-.72)/.38*Math.PI)*.16;o.onda=true}
        const ab=app===o.p;if(ab){ry=o.gira+(arr?0:Math.sin(t*.8)*.35*b)}
        o.corpo.position.y=y;o.corpo.scale.set(1/Math.sqrt(q),q,1/Math.sqrt(q));o.corpo.rotation.y=ry;o.pe.position.y=y*.8;o.pe.rotation.y=ry;
        if(ab&&m<1.2&&b){pinta(o,m,0);o.onda=true}else if(s<1&&b)pinta(o,9,s);else if(o.onda){pinta(o,9,0);o.onda=false}
        o.g.visible=!app||o.p===app||area!==I.a||largo()})}
    for(const n of nuv){const u=n.userData;if(!calmo.matches)u.x+=u.v*dt;if(u.x>70)u.x=-70;n.position.set(olho.x+u.x,olho.y+u.y,olho.z+u.z-10);n.visible=true}
    R.render(S,cam);rotulos()}
  function tam(){const r=$('main').getBoundingClientRect();vw=Math.max(1,r.width);vh=Math.max(1,r.height);R.setPixelRatio(dpr);R.setSize(vw,vh,false);cam.aspect=vw/vh;cam.updateProjectionMatrix();vai(true);if(!app){ini=t;dur=0}}
  function noite(){const d=document.documentElement.dataset.theme,n=d?d==='dark':matchMedia('(prefers-color-scheme:dark)').matches;hemi.intensity=n?1.25:1.9;hemi.color.set(n?'#9fb2ff':'#e8f6ff');sol.intensity=n?2.3:3.1;sol.color.set(n?'#cfd8ff':'#fff1d6')}
  noite();const obsT=new MutationObserver(noite);obsT.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});matchMedia('(prefers-color-scheme:dark)').addEventListener('change',noite);
  const obsR=new ResizeObserver(tam);obsR.observe($('main'));
  cv.addEventListener('pointerdown',e=>{if(!app)return;arr=e.clientX;cv.setPointerCapture(e.pointerId)});
  cv.addEventListener('pointermove',e=>{if(arr===null||!app)return;const o=ILH.find(i=>i.a===area).ic.find(o=>o.p===app);o.gira+=(e.clientX-arr)*.012;arr=e.clientX});
  for(const f of['pointerup','pointercancel'])cv.addEventListener(f,()=>arr=null);
  cv.addEventListener('click',()=>{if(app)mundo.pula(app)});
  function laco(ms){const dt=Math.min(.05,(ms-ant)/1000||0);if(ant&&ms-ant>45){if(++lento>40&&dpr>1){dpr=1;lento=0;tam()}}ant=ms;quadro(dt)}
  if(!window.__TESTE)R.setAnimationLoop(laco);
  cv.addEventListener('webglcontextlost',()=>{document.body.classList.add('sem3d');icones2d()});
  return{vai,quadro,pula(p){for(const I of ILH)for(const o of I.ic)if(o.p===p&&t-o.t0>1)o.t0=t},ilha(id){destaque=id;ILH.find(i=>i.a.id===id)?.ic.forEach((o,i)=>{o.t0=t+i*.05})}}
}
try{mundo=criaMundo()}catch(e){console.error(e);document.body.classList.add('sem3d')}
abreArea(location.hash.slice(1),true);
window.__m={get mundo(){return mundo},abreArea,abreApp,metodo};
