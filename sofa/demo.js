import * as T from './vendor/three.min.js';

/* ---------- idioma: el mismo que el portfolio (?lang=es o lo guardado en pt-lang); sin nada, inglés ---------- */
const ES=(()=>{ const q=new URLSearchParams(location.search).get('lang'); try{ if(q) localStorage.setItem('pt-lang',q==='es'?'es':'en'); return (q||localStorage.getItem('pt-lang'))==='es'; }catch{ return q==='es'; } })();
const EN={Lino:'Linen','Trama gruesa':'Chunky weave',Espiga:'Herringbone','Bouclé':'Bouclé',Terciopelo:'Velvet',Pana:'Corduroy',
 Arena:'Sand',Salvia:'Sage','Azul lavado':'Washed blue',Teja:'Terracotta',Crudo:'Ecru',Piedra:'Stone',Mostaza:'Mustard',Antracita:'Anthracite','Gris perla':'Pearl gray',Tabaco:'Tobacco',Marino:'Navy',Musgo:'Moss',Nieve:'Snow',Avena:'Oat','Rosa palo':'Dusty pink',Grafito:'Graphite',Botella:'Bottle green',Burdeos:'Burgundy','Azul noche':'Midnight blue',Ocre:'Ochre',Camel:'Camel','Óxido':'Rust',Oliva:'Olive',Topo:'Taupe',
 Roble:'Oak',Nogal:'Walnut',Negro:'Black','A juego':'Matching','En contraste':'Contrasting'};
const t=es=>ES?es:EN[es], di=(en,es)=>ES?es:en;
const nombreTela=(f,c)=>ES?f.nombre+' '+c[0].toLowerCase():t(c[0])+' '+t(f.nombre).toLowerCase();
if(ES){ document.documentElement.lang='es'; document.title='Configurador 3D de sofá — Pol Taugourdeau Pascual';
  document.querySelectorAll('[data-es]').forEach(e=>e.textContent=e.dataset.es);
  document.querySelectorAll('[data-es-label]').forEach(e=>e.setAttribute(e.tagName==='IMG'?'alt':'aria-label',e.dataset.esLabel));
  document.getElementById('escribir').href='mailto:poltaugourdeau11@gmail.com?subject=Configurador%203D';
  document.querySelector('link[rel=canonical]').href='https://poltaugourdeau.com/sofa/?lang=es';
  Object.assign(document.getElementById('idioma'),{textContent:'English',hreflang:'en',lang:'en',search:'?lang=en'}); }
document.getElementById('idioma').addEventListener('click',e=>{ e.currentTarget.hash=location.hash; });

/* Telas: lado = cm reales que ocupa la imagen; media = detalle medio (sale de modelo/telas.py). Precios de ejemplo. */
const FAMILIAS=[
 {id:'lino',nombre:'Lino',precio:1690,lado:8,media:.65,brillo:.15,relieve:.8,colores:[['Arena','#c9b798'],['Salvia','#8f9a80'],['Azul lavado','#7f93a3'],['Teja','#b06a4c']]},
 {id:'trama',nombre:'Trama gruesa',precio:1690,lado:9,media:.64,brillo:.2,relieve:1,colores:[['Crudo','#ddd3c1'],['Piedra','#99948a'],['Mostaza','#c0933d'],['Antracita','#4a4c4f']]},
 {id:'espiga',nombre:'Espiga',precio:1790,lado:10,media:.66,brillo:.15,relieve:.8,colores:[['Gris perla','#b3b2ae'],['Tabaco','#8a6547'],['Marino','#3d4c66'],['Musgo','#686d49']]},
 {id:'boucle',nombre:'Bouclé',precio:1990,lado:12,media:0.84,brillo:.5,relieve:1,colores:[['Nieve','#ece6da'],['Avena','#cdbb9f'],['Rosa palo','#cfa598'],['Grafito','#5d5c5b']]},
 {id:'terciopelo',nombre:'Terciopelo',precio:2090,lado:20,media:.8,brillo:1,relieve:.6,colores:[['Botella','#1f5145'],['Burdeos','#7a2336'],['Azul noche','#26395f'],['Ocre','#b67a26']]},
 {id:'pana',nombre:'Pana',precio:1890,lado:7,media:.74,brillo:.7,relieve:.8,colores:[['Camel','#b98650'],['Óxido','#a14f2b'],['Oliva','#6f6c3b'],['Topo','#81746a']]}];
const PATAS=[['Roble','#b98a57',.5,0],['Nogal','#5b3a25',.45,0],['Negro','#1b1b1b',.4,.2]];
const COJINES=['A juego','En contraste'];
const TODAS=FAMILIAS.flatMap((f,i)=>f.colores.map((c,j)=>({f:i,c:j,id:f.id+'-'+c[0].normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replaceAll(' ','-'),nombre:nombreTela(f,c)})));
const $=i=>document.getElementById(i), nuevo=(t,p={})=>Object.assign(document.createElement(t),p);
const leer=async n=>{ const r=await fetch(n); if(!r.ok) throw Error(n+' '+r.status); return r.arrayBuffer(); };
/* el modelo va en gzip y lo abre el navegador: un descompresor en WebAssembly lo bloquean los visores de archivos de las apps */
const abrir=b=>new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
const calma=matchMedia('(prefers-reduced-motion:reduce)');

const estado={f:0,c:0,patas:0,cojines:1,propia:null};
const inicial=TODAS.find(t=>t.id===location.hash.slice(1)); if(inicial) Object.assign(estado,{f:inicial.f,c:inicial.c});

/* ---------- escena ---------- */
const lienzo=$('lienzo');
let pinta;
try{ pinta=new T.WebGLRenderer({canvas:lienzo,antialias:true,alpha:true}); }
catch(e){ $('carga').textContent=di('The sofa cannot be moved here: this viewer does not support 3D. Open the page in Chrome.','Aquí no se puede mover el sofá: este visor no permite 3D. Abre la página en Chrome.'); throw e; }
pinta.toneMapping=T.NeutralToneMapping; pinta.toneMappingExposure=1; pinta.shadowMap.enabled=true; pinta.shadowMap.type=T.PCFShadowMap; pinta.shadowMap.autoUpdate=false;
const escena=new T.Scene(), camara=new T.PerspectiveCamera(26,1,.1,40), mando=new T.OrbitControls(camara,lienzo);
Object.assign(mando,{enablePan:false,enableDamping:!calma.matches,dampingFactor:.08,minDistance:1.4,maxDistance:12,minPolarAngle:.75,maxPolarAngle:1.53,enableZoom:true,zoomSpeed:.6});
/* el dedo hacia arriba y la rueda mueven la página, no el sofá; para acercarse, dos dedos, Ctrl+rueda o «De cerca» */
lienzo.style.touchAction='pan-y'; lienzo.addEventListener('wheel',e=>{ if(!e.ctrlKey) e.stopImmediatePropagation(); },{capture:true});
/* luz de estudio hecha con paneles: sin descargar ningún HDR */
{ const s=new T.Scene(), panel=(c,i,x,y,z,a,b)=>{const m=new T.Mesh(new T.PlaneGeometry(a,b),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide})); m.position.set(x,y,z); m.lookAt(0,0,0); s.add(m);};
  s.add(new T.Mesh(new T.BoxGeometry(20,20,20),new T.MeshBasicMaterial({color:new T.Color('#fff').multiplyScalar(.42),side:T.BackSide})));
  panel('#fffaf4',5,-5,4,4,5,5); panel('#f6f9ff',1.8,6,2.5,2,3,5); panel('#ffffff',1.6,0,7,0,7,4); panel('#ffffff',2,2,3,-7,7,2);
  const g=new T.PMREMGenerator(pinta); escena.environment=g.fromScene(s,.03).texture; g.dispose(); }
const sol=new T.DirectionalLight('#fffaf3',1.6); sol.position.set(-2.6,3.4,3); sol.castShadow=true; sol.shadow.mapSize.set(1536,1536); sol.shadow.radius=5; sol.shadow.bias=-.0004; sol.shadow.normalBias=.012;
Object.assign(sol.shadow.camera,{left:-1.7,right:1.7,top:1.3,bottom:-1.3,near:1,far:9}); escena.add(sol);

const texturas={}, cargador=new T.TextureLoader();
const textura=id=>texturas[id]??=cargador.loadAsync(`telas/${id}.webp`).then(t=>{t.wrapS=t.wrapT=T.RepeatWrapping; t.colorSpace=T.NoColorSpace; t.anisotropy=8; return t;});

/* Material de tela: la imagen lleva el relieve en R y G y el detalle de color en B. */
function materialTela(){
  const m=new T.MeshPhysicalMaterial({roughness:.92,vertexColors:true,sheenRoughness:.45});
  m.userData.u={detalle:{value:1},media:{value:.6}};
  m.onBeforeCompile=s=>{ Object.assign(s.uniforms,{uDetalle:m.userData.u.detalle,uMedia:m.userData.u.media});
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uDetalle,uMedia;')
     .replace('#include <map_fragment>',`#include <map_fragment>
#if defined(USE_NORMALMAP)
 diffuseColor.rgb*=mix(1.,pow(texture2D(normalMap,vNormalMapUv,-.7).b/uMedia,1.35),uDetalle); /* -.7 y 1.35: el dibujo aguanta de lejos */
#endif`)
     .replace('#include <normal_fragment_maps>',`#if defined(USE_NORMALMAP)
 vec3 mapN=vec3(texture2D(normalMap,vNormalMapUv).xy*2.-1.,0.); mapN.xy*=normalScale; mapN.z=sqrt(max(0.,1.-dot(mapN.xy,mapN.xy))); normal=normalize(tbn*mapN);
#endif`); };
  return m;
}
const mat={tela:materialTela(),cojin:materialTela(),vivocojin:new T.MeshStandardMaterial({vertexColors:true,roughness:.95}),vivo:new T.MeshStandardMaterial({vertexColors:true,roughness:.95}),pata:new T.MeshStandardMaterial({vertexColors:true})};
let sofa, listo=false, pendiente=0;
const pedir=()=>{ if(listo) pendiente||=requestAnimationFrame(cuadro); };
function cuadro(){ pendiente=0; const sigue=mando.update(); document.querySelector('.titular').classList.toggle('fuera',camara.position.distanceTo(mando.target)<distancia()*.8); pinta.render(escena,camara); if($('medidas').ariaPressed==='true') cotas(); if(sigue) pedir(); }
mando.addEventListener('change',pedir);

async function vestir(m,fam,color){ /* pone tela y color en un material */
  const f=FAMILIAS[fam], base=await textura(f.id); 
  const nueva=!m.normalMap, habia=!!m.map; m.map=null; m.normalMap=base; m.normalScale.setScalar(f.relieve);
  base.repeat.setScalar(100/f.lado); m.userData.u.media.value=f.media; m.userData.u.detalle.value=1;
  m.color.set(color); m.sheen=f.brillo; m.sheenColor.set(color).lerp(new T.Color('#fff'),.35).multiplyScalar(.4); m.sheenRoughness=f.id==='terciopelo'?.45:.6;
  if(nueva||habia) m.needsUpdate=true;
}
const contraste=(f,c)=>TODAS.find(t=>t.id===({lino:'trama-crudo',trama:'terciopelo-ocre',espiga:'terciopelo-burdeos',boucle:'lino-teja',terciopelo:'boucle-nieve',pana:'lino-arena'})[FAMILIAS[f].id]);
async function aplicarA(f,c){ /* el vivo va liso: es un cordón al bies y el dibujo no se lee en él */
  const color=FAMILIAS[f].colores[c][1], o=estado.cojines?contraste(f,c):{f,c};
  await Promise.all([vestir(mat.tela,f,color),vestir(mat.cojin,o.f,FAMILIAS[o.f].colores[o.c][1])]); mat.vivo.color.set(color); mat.vivocojin.color.set(FAMILIAS[o.f].colores[o.c][1]);
}
let turno=0;
async function aplicar(){
  const vez=++turno, f=FAMILIAS[estado.f], [nombre,color]=f.colores[estado.c], p=PATAS[estado.patas];
  $('nombre-color').textContent=estado.propia?di('from your fabric','el de tu tela'):t(nombre); $('precio').textContent=estado.propia?di('Your price','Tu tarifa'):f.precio.toLocaleString(di('en-IE','es-ES'),{style:'currency',currency:'EUR',maximumFractionDigits:0,useGrouping:'always'});
  document.documentElement.style.setProperty('--tela',estado.propia?.tono||color);
  mat.pata.color.set(p[1]); mat.pata.roughness=p[2]; mat.pata.metalness=p[3];
  try{ await aplicarA(estado.f,estado.c); }catch(e){ console.error(e); $('carga').hidden=false; $('carga').textContent=di('This fabric could not be loaded. Please try again.','No se ha podido cargar esta tela. Vuelve a intentarlo.'); return; }
  if(vez!==turno) return;
  if(estado.propia){ mat.vivo.color.set(estado.propia.tono); if(!estado.cojines) mat.vivocojin.color.set(estado.propia.tono); }
  if(estado.propia) for(const m of [mat.tela,...(estado.cojines?[]:[mat.cojin])]){ m.map=estado.propia.mapa; m.color.set('#fff'); m.normalMap=estado.propia.relieve; m.normalScale.setScalar(.6); m.userData.u.detalle.value=0; m.sheen=.15; m.needsUpdate=true; }
  lienzo.ariaLabel=di('Three-seat sofa in 3D, in ','Sofá de tres plazas en 3D, en ')+(estado.propia?di('your fabric','tu tela'):nombreTela(f,f.colores[estado.c]).toLowerCase()); pedir();
}

/* ---------- encuadre y medidas ---------- */
const centro=new T.Vector3(0,.4,0), VISTAS={lado:[-.62,.3,1,1],frente:[0,.16,1,1],cerca:[.42,.5,1,.42]};
let vista='lado', vuelo;
function distancia(){ const v=Math.tan(camara.fov*Math.PI/360); return Math.max(1.3/(v*camara.aspect),.92/v); }
function mirar(v,ya){
  vista=v; const [x,y,z,k]=VISTAS[v], fin=new T.Vector3(x,y,z).normalize().multiplyScalar(distancia()*k), obj=v==='cerca'?new T.Vector3(.45,.5,.1):centro.clone();
  fin.add(obj); const a=camara.position.clone(), b=mando.target.clone(), t0=performance.now(); cancelAnimationFrame(vuelo);
  document.querySelectorAll('[data-vista]').forEach(e=>e.ariaPressed=e.dataset.vista===v);
  const paso=()=>{ const t=ya||calma.matches?1:Math.min(1,(performance.now()-t0)/700), e=1-(1-t)**3; camara.position.lerpVectors(a,fin,e); mando.target.lerpVectors(b,obj,e); mando.update(); pedir(); if(t<1) vuelo=requestAnimationFrame(paso); }; paso();
}
function talla(){
  const w=lienzo.clientWidth,h=lienzo.clientHeight; if(!w||!h) return; pinta.setPixelRatio(Math.min(devicePixelRatio,2)); pinta.setSize(w,h,false); camara.aspect=w/h;
  /* el sofá baja un poco para dejar sitio al titular */ camara.setViewOffset(w,h,0,-h*(w<700?.1:.075),w,h); camara.updateProjectionMatrix(); if(listo) mirar(vista,true);
}
new ResizeObserver(talla).observe(lienzo);
let caja3, lineas;
function cotas(){
  const {min:a,max:b}=caja3, d=.09, P=[[[a.x,0,b.z+d],[b.x,0,b.z+d]],[[b.x+d,0,a.z],[b.x+d,0,b.z]],[[a.x-d,0,a.z],[a.x-d,b.y,a.z]]].map(l=>l.map(p=>new T.Vector3(...p)));
  if(!lineas){ lineas=new T.LineSegments(new T.BufferGeometry().setFromPoints(P.flat()),new T.LineBasicMaterial({color:'#1d1c1a'})); escena.add(lineas);
    $('cotas').replaceChildren(...P.map(([p,q])=>nuevo('span',{textContent:Math.round(p.distanceTo(q)*100)+' cm'}))); pedir(); }
  [...$('cotas').children].forEach((e,i)=>{ const v=P[i][0].clone().lerp(P[i][1],.5).project(camara); e.style.left=Math.min(94,Math.max(6,(v.x+1)*50))+'%'; e.style.top=(1-v.y)*50+'%'; });
}
$('medidas').onclick=e=>{ const si=e.target.ariaPressed!=='true'; e.target.ariaPressed=si; if(!listo) return; if(si) cotas(); lineas.visible=si; $('cotas').hidden=!si; pedir(); };
document.querySelectorAll('[data-vista]').forEach(b=>b.onclick=()=>listo&&mirar(b.dataset.vista));

/* ---------- fotos: mismo modelo, otra cámara ---------- */
const camFoto=new T.PerspectiveCamera(21,4/3,.1,40);
const encuadrar=cerca=>{ camFoto.position.set(...(cerca?[.62,.95,2.1]:[-2.4,1.5,4.62])); camFoto.lookAt(...(cerca?[.42,.52,.1]:[0,.42,0])); }; encuadrar(false);
function disparar(w,h,tipo='image/webp'){ /* foto con fondo blanco; deja la escena como estaba */
  const pr=pinta.getPixelRatio(), v=lineas?.visible; if(lineas) lineas.visible=false;
  pinta.setPixelRatio(1); pinta.setSize(w,h,false); camFoto.aspect=w/h; camFoto.updateProjectionMatrix(); pinta.setClearColor('#fff',1); pinta.render(escena,camFoto);
  const u=lienzo.toDataURL(tipo,.86); pinta.setClearColor('#000',0); if(lineas) lineas.visible=v; pinta.setPixelRatio(pr); pinta.setSize(lienzo.clientWidth,lienzo.clientHeight,false); return u;
}
let cerca=false;
$('foto').onclick=()=>{ cerca=false; if(!listo) return; retratar(); $('caja').showModal(); };
$('acercar').onclick=()=>{ cerca=!cerca; retratar(); };
function retratar(){ encuadrar(cerca); $('acercar').textContent=cerca?di('See the whole sofa','Ver el sofá entero'):di('See the fabric up close','Ver la tela de cerca'); const n=(estado.propia?di('your fabric','tu tela'):TODAS[estado.f*4+estado.c].nombre).toLowerCase(), u=disparar(2000,1500,'image/png'); encuadrar(false); pinta.render(escena,camara);
  $('t-foto').textContent=di('Sofa in ','Sofá en ')+n; Object.assign($('img-foto'),{src:u,alt:di('Product photo of the sofa in ','Foto de producto del sofá en ')+n}); Object.assign($('bajar'),{href:u,download:'sofa-'+(estado.propia?di('your-fabric','tu-tela'):TODAS[estado.f*4+estado.c].id)+(cerca?di('-close','-cerca'):'')+'.png'}); }
$('cerrar').onclick=()=>$('caja').close();
let haciendo=false;
async function sesion(){ /* las 24 */
  if(haciendo||!listo) return; haciendo=true;
  await Promise.all(FAMILIAS.map(f=>textura(f.id)));
  for(const [i,t] of TODAS.entries()){
    await new Promise(r=>setTimeout(r));  /* deja respirar a la página entre foto y foto */
    const g=turno, map=mat.tela.map;
    await aplicarA(t.f,t.c); const u=disparar(560,420);
    /* vuelve a lo que el visitante tenía puesto antes de que se vea */
    if(estado.propia||g!==turno||map) await aplicar(); else await aplicarA(estado.f,estado.c); pinta.render(escena,camara);
    const im=nuevo('img',{src:u,alt:''}); $('rejilla').children[i].firstChild.replaceWith(im);
  }
  $('tiempo').textContent=di('Taken by your browser, from the same 3D model. Tap one to put it on the sofa.','Las ha hecho tu navegador, con el mismo modelo 3D. Toca una para ponérsela al sofá.');
}

/* ---------- controles ---------- */
const opcion=(grupo,i,marcada,etiqueta,extra)=>{ const l=nuevo('label',{className:'op'}), r=nuevo('input',{type:'radio',name:grupo,value:i,checked:marcada}); l.append(r); if(extra) l.append(extra); if(etiqueta) l.append(nuevo('span',{textContent:etiqueta})); return l; };
function pintarColores(){ $('familias').querySelectorAll('canvas').forEach((cv,i)=>muestra(cv,FAMILIAS[i],i===estado.f?estado.c:0).catch(e=>console.error(e))); $('colores').replaceChildren(...FAMILIAS[estado.f].colores.map(([n,c],i)=>{ const p=nuevo('i'); p.style.setProperty('--c',c); const l=opcion('color',i,!estado.propia&&i===estado.c,'',p); l.firstChild.ariaLabel=l.title=t(n); return l; })); }
async function muestra(cv,f,color){ /* trocito de tela a doble tamaño, sacado de la misma imagen que viste el sofá */
  const im=(await textura(f.id)).image, x=cv.getContext('2d',{willReadFrequently:true}); x.drawImage(im,0,0,270,200,0,0,270,200); const d=x.getImageData(0,0,270,200), c=new T.Color(f.colores[color][1]).convertLinearToSRGB();
  for(let i=0;i<d.data.length;i+=4){ const l=(d.data[i+2]/255/f.media*.6+.4)*(1+(d.data[i]-128)/-255*.8+(d.data[i+1]-128)/255*.5); d.data[i]=c.r*255*l; d.data[i+1]=c.g*255*l; d.data[i+2]=c.b*255*l; } x.putImageData(d,0,0); }
$('familias').append(...FAMILIAS.map((f,i)=>{ const cv=nuevo('canvas',{width:270,height:200}); cv.ariaHidden='true'; return opcion('familia',i,i===estado.f,t(f.nombre),cv); }));
$('cojines').append(...COJINES.map((n,i)=>opcion('cojines',i,i===estado.cojines,t(n))));
$('patas').append(...PATAS.map((p,i)=>opcion('patas',i,i===estado.patas,t(p[0]))));
$('rejilla').append(...TODAS.map((t,i)=>{ const b=nuevo('button',{type:'button'}); b.append(nuevo('i'),t.nombre); b.onclick=()=>{ elegir(t.f,t.c); scrollTo({top:0}); lienzo.focus?.(); }; return b; }));
function elegir(f,c){ Object.assign(estado,{f,c,propia:null}); document.querySelector(`[name=familia][value="${f}"]`).checked=true; pintarColores(); guardar(); aplicar(); }
function guardar(){ try{ history.replaceState(null,'','#'+TODAS[estado.f*4+estado.c].id); }catch(e){ console.warn('No se guarda la tela en la dirección:',e.message); } }
$('telas').addEventListener('change',e=>{ const v=+e.target.value;
  if(e.target.name==='familia') elegir(v,0); else if(e.target.name==='color') { estado.c=v; estado.propia=null; document.querySelector(`[name=familia][value="${estado.f}"]`).checked=true; guardar(); aplicar(); }
  else { estado[e.target.name]=v; aplicar(); } });

/* ---------- tela propia ---------- */
function casar(cv,x){ /* funde cada borde con el contrario para que la foto se repita sin espejo ni corte a cuchillo */
  for(const eje of [0,1]){ const {width:w,height:h}=cv, L=eje?h:w, b=Math.round(L*.08), copia=nuevo('canvas',{width:w,height:h}), y=copia.getContext('2d');
    y.drawImage(cv,eje?0:L-b,eje?L-b:0,eje?w:b,eje?b:h,0,0,eje?w:b,eje?b:h); y.globalCompositeOperation='destination-in';
    const g=y.createLinearGradient(0,0,eje?0:b,eje?b:0); g.addColorStop(0,'#000'); g.addColorStop(1,'#0000'); y.fillStyle=g; y.fillRect(0,0,w,h);
    x.drawImage(copia,0,0); const r=nuevo('canvas',{width:eje?w:w-b,height:eje?h-b:h}); r.getContext('2d').drawImage(cv,0,0); cv.width=r.width; cv.height=r.height; x.drawImage(r,0,0); }
}
function relieveDe(x){ /* relieve aproximado: lo claro sobresale */
  const {width:w,height:h}=x.canvas, d=x.getImageData(0,0,w,h).data, L=new Float32Array(w*h); for(let i=0;i<L.length;i++) L[i]=(d[i*4]*.3+d[i*4+1]*.6+d[i*4+2]*.1)/255;
  const s=new ImageData(w,h); for(let j=0;j<h;j++) for(let i=0;i<w;i++){ const k=j*w+i, a=(L[j*w+(i+1)%w]-L[j*w+(i+w-1)%w])*2, b=(L[((j+1)%h)*w+i]-L[((j+h-1)%h)*w+i])*2, z=1/Math.hypot(a,b,1); s.data.set([128-a*z*127,128+b*z*127,255,255],k*4); }
  const c=nuevo('canvas',{width:w,height:h}); c.getContext('2d').putImageData(s,0,0); return new T.CanvasTexture(c);
}
$('archivo').onchange=e=>{ $('poner').disabled=!e.target.files[0]; $('aviso-tela').textContent=''; };
$('poner').onclick=async()=>{
  const f=$('archivo').files[0], cm=+$('ancho').value, av=$('aviso-tela'); av.className='mal';
  if(!(cm>=2&&cm<=200)){ av.textContent=di('Enter a width between 2 and 200 centimeters.','Escribe un ancho entre 2 y 200 centímetros.'); $('ancho').focus(); return; }
  if(!/^image\/(jpeg|png|webp)$/.test(f.type)){ av.textContent=di('That file does not work. Use a JPG, PNG or WebP photo.','Ese fichero no sirve. Usa una foto JPG, PNG o WebP.'); return; }
  let b; try{ b=await createImageBitmap(f); }catch(err){ console.error(err); av.textContent=di('That photo cannot be opened. Try another one.','No se puede abrir esa foto. Prueba con otra.'); return; }
  const k=Math.min(1,1024/Math.max(b.width,b.height)), cv=nuevo('canvas',{width:Math.round(b.width*k),height:Math.round(b.height*k)}), x=cv.getContext('2d',{willReadFrequently:true}); x.drawImage(b,0,0,cv.width,cv.height); casar(cv,x);
  const mini=nuevo('canvas',{width:1,height:1}).getContext('2d'); mini.imageSmoothingQuality='high'; mini.drawImage(cv,0,0,1,1); const [r,g,a]=mini.getImageData(0,0,1,1).data;
  const m=new T.CanvasTexture(cv); m.colorSpace=T.SRGBColorSpace; const n=relieveDe(x); n.colorSpace=T.NoColorSpace;
  for(const t of [m,n]){ t.wrapS=t.wrapT=T.RepeatWrapping; t.anisotropy=8; t.repeat.set(100/cm,100/(cm*cv.height/cv.width)); t.needsUpdate=true; }
  const vieja=estado.propia; estado.propia={mapa:m,relieve:n,tono:`rgb(${r},${g},${a})`}; pintarColores(); document.querySelectorAll('[name=familia]').forEach(r=>r.checked=false); await aplicar(); vieja?.mapa.dispose(); vieja?.relieve.dispose(); av.className=''; av.textContent=di('Done. See it above.','Puesta. Mírala arriba.'); scrollTo({top:0});
};

/* ---------- arranque ---------- */
pintarColores(); talla();
try{
  const lector=new T.GLTFLoader(), [bin]=await Promise.all([leer('sofa.bin'),aplicar()]), g=await lector.parseAsync(await abrir(bin),'');
  sofa=g.scene; sofa.traverse(o=>{ if(!o.isMesh) return; const n=o.material.name; o.material=mat[n]; o.castShadow=o.receiveShadow=true; });
  escena.add(sofa); caja3=new T.Box3().setFromObject(sofa,true);
  const s=new T.Mesh(new T.PlaneGeometry(3.2,2),new T.MeshBasicMaterial({color:'#17120c',transparent:true,opacity:.8,alphaMap:await cargador.loadAsync('telas/sombra.webp'),depthWrite:false,toneMapped:false})); s.rotation.x=-Math.PI/2; s.position.y=.001; escena.add(s);
  const r=new T.Mesh(new T.PlaneGeometry(9,9),new T.ShadowMaterial({opacity:.13})); r.rotation.x=-Math.PI/2; r.receiveShadow=true; escena.add(r);
  pinta.shadowMap.needsUpdate=true; listo=true; $('carga').hidden=$('quieta').hidden=true; talla(); pinta.render(escena,camara); performance.mark('sofa-visible');
  new IntersectionObserver((v,o)=>{ if(v.some(x=>x.isIntersecting)){ o.disconnect(); sesion().catch(e=>{ console.error(e); $('tiempo').textContent=di('The photos could not be taken on this device.','No se han podido hacer las fotos en este dispositivo.'); }); } },{rootMargin:'200px'}).observe($('rejilla'));
}catch(e){ console.error(e); $('carga').hidden=false; $('carga').textContent=di('The 3D model could not be loaded. Try opening the page in Chrome. (','No se ha podido cargar el 3D. Prueba a abrir la página en Chrome. (')+String(e.message).slice(0,90)+')'; }
