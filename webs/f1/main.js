import * as THREE from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js'
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js'
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js'
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js'

const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches
const phone=matchMedia('(max-width:700px)').matches
const FRONT=1            // +1 si el morro mira a +z
const FLOOR=-.69
const clamp=THREE.MathUtils.clamp, lerp=THREE.MathUtils.lerp
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2

// ---------- lo que no necesita 3D: textos, galería, vídeo ----------
const secs=$$('section[data-s]')
const video=$('video'), track=$('#track'), works=$('#works')
new IntersectionObserver(([e])=>{ if(calm)return; e.isIntersecting?video.play().catch(()=>{}):video.pause() },{threshold:.35}).observe(video)
let counted=false
function count(){ if(counted)return; counted=true; const t0=performance.now()
  const step=now=>{const k=ease(clamp((now-t0)/1600,0,1));$$('[data-n]').forEach(e=>e.textContent=Math.round(e.dataset.n*k).toLocaleString('en-US'));if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)}

// ---------- 3D ----------
let renderer
try{ renderer=new THREE.WebGLRenderer({canvas:$('#gl'),antialias:!phone,powerPreference:'high-performance'}) }
catch(e){ $('#nogl').style.display='block'; $('#load').classList.add('fin'); secs.forEach(s=>s.classList.add('on')); throw e }
renderer.toneMapping=THREE.ACESFilmicToneMapping
renderer.toneMappingExposure=1.05
let dpr=Math.min(devicePixelRatio,phone?1.5:1.75)
const scene=new THREE.Scene()
const BG=new THREE.Color(0x06060a); scene.background=BG.clone(); scene.fog=new THREE.Fog(scene.background,13,30)
const cam=new THREE.PerspectiveCamera(32,1,.1,80)

// Estudio de luces: tiras emisivas convertidas en entorno de reflejos
function studio(){
  const s=new THREE.Scene(); s.background=new THREE.Color(0x050507)
  const strip=(w,h,x,y,z,i,c=0xffffff)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)}
  strip(1.6,9,0,6,0,6); strip(8,8,0,9,0,1.1); strip(.3,8,2.6,5,0,5); strip(.3,8,-2.6,5,0,5); strip(9,.5,-6,2.4,0,4); strip(9,.5,6,1.6,0,3); strip(6,2.5,0,2,-8,1.2); strip(5,.35,0,.6,8,3); strip(3,3,-5,4,5,1.4); strip(2,6,6,3,-5,.9,0x9db8ff)
  const p=new THREE.PMREMGenerator(renderer); const t=p.fromScene(s,.02).texture; p.dispose(); return t
}
scene.environment=studio()
const key=new THREE.DirectionalLight(0xffffff,2.6); key.position.set(3,5,4); scene.add(key)
const rim=new THREE.DirectionalLight(0xff7a2e,2); rim.position.set(-4,1.5,-4); scene.add(rim)

// Pabellón de portales hexagonales: se encienden uno a uno al entrar
const tubes=[]
const hexG=(()=>{const sh=new THREE.Shape(), hole=new THREE.Path();for(let i=0;i<=6;i++){const a=i*Math.PI/3;sh[i?'lineTo':'moveTo'](Math.cos(a)*4.3,Math.sin(a)*4.3);hole[i?'lineTo':'moveTo'](Math.cos(a)*4.22,Math.sin(a)*4.22)}sh.holes.push(hole);return new THREE.ShapeGeometry(sh)})()
const hall=new THREE.Group(); scene.add(hall)
for(let i=0;i<7;i++){const m=new THREE.Mesh(hexG,new THREE.MeshBasicMaterial({color:0x000000,side:THREE.DoubleSide,fog:false}));m.position.set(0,1.5,-3.4-i*2.6);hall.add(m);tubes.push(m)}
// telón de color detrás de todo
const sky=new THREE.Mesh(new THREE.SphereGeometry(40,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{uBg:{value:scene.background},uAcc:{value:new THREE.Color(0xff7a2e)},uK:{value:0}},
  vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 uBg,uAcc;uniform float uK;varying vec3 vP;void main(){vec3 d=normalize(vP);float g=exp(-pow((d.y-.04)*4.2,2.));gl_FragColor=vec4(mix(uBg,uAcc*.42,g*uK),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}))
sky.renderOrder=-1; scene.add(sky)

// Texto gigante dentro de la escena: queda detrás del coche y el coche lo tapa
const words={}
function word(t){ if(words[t])return words[t]; const c=document.createElement('canvas');const x=c.getContext('2d');const f='900 300px Inter, system-ui, sans-serif';x.font=f;x.letterSpacing='-18px'
  c.width=Math.ceil(x.measureText(t).width)+40;c.height=320;x.font=f;x.letterSpacing='-18px';x.textBaseline='middle';const g=x.createLinearGradient(0,40,0,300);g.addColorStop(0,'#fff');g.addColorStop(1,'rgba(255,255,255,0.12)');x.fillStyle=g;x.fillText(t,20,172)
  const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=4;return words[t]={tx,r:c.width/c.height} }
const big=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,fog:false})); big.renderOrder=2; scene.add(big)
let bigWord='', bigShow=0
function setWord(t){bigWord=t;big.material.map=word(t).tx;big.material.needsUpdate=true}
const dir=new THREE.Vector3()
function placeWord(dt){ bigShow+=(1-bigShow)*(1-Math.exp(-dt*3)); if(!bigWord){big.visible=false;return}
  cam.getWorldDirection(dir); const d=cam.position.length()+5.5, vh=2*d*Math.tan(cam.fov*Math.PI/360), vw=vh*cam.aspect
  const w=Math.min(vw*.96,vh*.42*word(bigWord).r)*(1.06-.06*bigShow), h=w/word(bigWord).r
  big.position.copy(cam.position).addScaledVector(dir,d); big.quaternion.copy(cam.quaternion); big.translateY(vh*(cam.aspect<.8?.2:.23)); if(cam.aspect>=.8)big.translateX(-vw*side); big.scale.set(w,h,1); big.visible=true; big.material.opacity=.82*bigShow }

// ---------- materiales con escáner ----------
const U={scan:{value:9},wireScan:{value:9},ghost:{value:0},acc:{value:new THREE.Color(0xff7a2e)},time:{value:0}}
function scanned(mat,{livery=false,wire=false,mirror=false}={}){
  mat.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,{uScan:U.scan,uWire:U.wireScan,uGhost:U.ghost,uAcc:U.acc})
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;varying vec3 vO;')
      .replace('#include <project_vertex>','#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;vO=position;')
    let f=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;varying vec3 vO;uniform float uScan,uWire,uGhost;uniform vec3 uAcc;')
    const s=`float s=vW.z*${FRONT.toFixed(1)};`
    f=f.replace('void main() {', wire
      ? `void main() {${s} if(s<uWire||(s>uScan&&uGhost<.01))discard;`
      : `void main() {${s} if(s<uScan)discard;`)
    if(livery) f=f.replace('#include <color_fragment>',`#include <color_fragment>
      float carbon=1.-smoothstep(-.47,-.455,vO.y);
      float line=smoothstep(.006,.0,abs(vO.y+.43-vO.z*.012)-.009);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012),carbon);
      diffuseColor.rgb=mix(diffuseColor.rgb,uAcc,line);`)
    if(!wire) f=f.replace('#include <opaque_fragment>',`outgoingLight+=uAcc*smoothstep(.12,0.,s-uScan)*step(-3.1,uScan)*2.5;
      ${mirror?'diffuseColor.a=1.;':''}\n#include <opaque_fragment>`)
    sh.fragmentShader=f
  }
  mat.customProgramCacheKey=()=>`${livery}${wire}${mirror}`
  return mat
}
const paint=scanned(new THREE.MeshPhysicalMaterial({color:0xf0560a,metalness:.55,roughness:.28,clearcoat:1,clearcoatRoughness:.04}),{livery:true})
const M={
  carbon:scanned(new THREE.MeshPhysicalMaterial({color:0x111114,metalness:.5,roughness:.38,clearcoat:.6,clearcoatRoughness:.15})),
  rubber:scanned(new THREE.MeshStandardMaterial({color:0x0b0b0c,metalness:0,roughness:.82})),
  rim:scanned(new THREE.MeshStandardMaterial({color:0x2a2a30,metalness:1,roughness:.28})),
  metal:scanned(new THREE.MeshStandardMaterial({color:0x8d8f96,metalness:1,roughness:.35})),
  dark:scanned(new THREE.MeshStandardMaterial({color:0x17171b,metalness:.6,roughness:.45})),
}
const wireMat=scanned(new THREE.MeshBasicMaterial({color:0xff7a2e,wireframe:true,transparent:true,opacity:.07,depthWrite:false,blending:THREE.AdditiveBlending}),{wire:true})
const matFor=n=>n.startsWith('05')?(n.endsWith('_t')?M.rubber:M.rim):n.startsWith('01')||n==='04_b'?paint:n.startsWith('04')?M.carbon:n==='06'||n==='03'?M.carbon:n==='07'?M.metal:M.dark
const boom={'01':[0,1.15,0],'04_a':[0,.2,-1.5],'04_b':[0,.45,1.5],'06':[0,.05,0],'07':[0,.6,-.9],'08':[0,2,.5],'09':[0,1.75,.2],'02':[0,.3,.4],'03':[0,.75,.2]}

// ---------- suelo, reflejo y viento ----------
const car=new THREE.Group(), mirror=new THREE.Group(); scene.add(car,mirror)
mirror.scale.y=-1; mirror.position.y=FLOOR*2
const radial=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');const g=x.createRadialGradient(128,128,10,128,128,128);g.addColorStop(0,'rgba(9,9,13,.7)');g.addColorStop(.3,'rgba(8,8,12,.86)');g.addColorStop(.7,'rgba(7,7,11,.8)');g.addColorStop(1,'rgba(6,6,10,0)');x.fillStyle=g;x.fillRect(0,0,256,256);return new THREE.CanvasTexture(c)})()
radial.colorSpace=THREE.SRGBColorSpace
const floor=new THREE.Mesh(new THREE.CircleGeometry(30,96),new THREE.MeshBasicMaterial({map:radial,transparent:true,depthWrite:false,fog:false}))
floor.rotation.x=-Math.PI/2; floor.position.y=FLOOR-.004; scene.add(floor)
const ring=new THREE.Mesh(new THREE.RingGeometry(3.55,3.565,160),new THREE.MeshBasicMaterial({color:0xff7a2e,transparent:true,opacity:0}))
ring.rotation.x=-Math.PI/2; ring.position.y=FLOOR; scene.add(ring)

const N=phone?70:150, SEG=18, wp=new Float32Array(N*SEG*6), seeds=Array.from({length:N},(_,i)=>({x:(Math.random()-.5)*2.6,y:FLOOR+.05+Math.random()*1.5,o:Math.random()}))
const windG=new THREE.BufferGeometry(); windG.setAttribute('position',new THREE.BufferAttribute(wp,3))
const windC=new Float32Array(N*SEG*6); for(let i=0;i<N*SEG*2;i++){const a=1-((i%(SEG*2))/(SEG*2));windC.set([a,a*.75,a*.55],i*3)}
windG.setAttribute('color',new THREE.BufferAttribute(windC,3))
const wind=new THREE.LineSegments(windG,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false})); wind.frustumCulled=false; scene.add(wind)
// línea de corriente: se abre alrededor del chasis
function flow(x,y,z,out){const hump=Math.exp(-z*z/3.2), near=Math.exp(-x*x*1.1); out[0]=x+Math.sign(x||1)*hump*.38*Math.exp(-x*x*2); out[1]=y+hump*near*Math.max(0,.62-(y-FLOOR)*.4); out[2]=z*FRONT}
const a=[0,0,0],b=[0,0,0]
function blow(t){let k=0;for(const s of seeds){const head=3.6-((t*.45+s.o)%1)*7.6;for(let i=0;i<SEG;i++){flow(s.x,s.y,head+i*.07,a);flow(s.x,s.y,head+(i+1)*.07,b);wp.set(a,k);wp.set(b,k+3);k+=6}}windG.attributes.position.needsUpdate=true}

// ---------- cámara por capítulos ----------
// [azimut°, elevación°, distancia, mira y, mira z, despiece, malla, viento, texto gigante]
const F=FRONT>0?0:180
const wireK=v=>Math.min(1,v[6]*1.3)
const SHOT={
  hero:   [34,9,8.6,-.1,0,0,0,0,'TAUGOURDEAU'],
  detail: [78,6,4.3,-.25,1.35,0,0,0,''],
  explode:[52,20,13.6,.35,0,1,0,0,'BREAKDOWN'],
  wire:   [0,82,10.5,0,0,0,1,0,'TOPOLOGY'],
  wind:   [91,7,9.4,0,0,0,0,1,'AERO'],
  paint:  [142,13,8.8,-.12,0,0,0,0,'PAINT'],
}
const INTRO=[[5,3,3.6,-.35,1.9],[68,5,7.4,-.2,.6],[34,9,8.6,-.1,0]]

let view=[...SHOT.hero], drag=0, dragV=0, px=null, mx=0,my=0, tIntro=calm?1:0, started=false, t0=0, chapter='hero'
addEventListener('pointerdown',e=>{if(chapter==='paint'&&e.target.closest('button,a')===null)px=e.clientX; if(started&&tIntro<1)tIntro=1})
addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5; if(px!==null){dragV=(e.clientX-px)*.45;drag-=dragV;px=e.clientX}})
addEventListener('pointerup',()=>px=null); addEventListener('pointercancel',()=>px=null)
addEventListener('wheel',()=>{if(started)tIntro=1},{passive:true}); addEventListener('scroll',()=>{if(started&&scrollY>40)tIntro=1},{passive:true})

const PAINTS=[[0xf0560a,0xff7a2e,0x06060a],[0x0b4aa8,0x5cc8f2,0x040a14],[0x03603e,0x2ee6a6,0x03100b],[0x96075a,0xff3fbf,0x10040d],[0xa9abb2,0xf2f2f2,0x0b0b0d]]
let target=PAINTS[0]
$$('.sw button').forEach(btn=>btn.addEventListener('click',()=>{target=PAINTS[btn.dataset.p];$$('.sw button').forEach(o=>o.setAttribute('aria-pressed',o===btn));sweep=performance.now()}))
let sweep=0, side=0
const tmpC=new THREE.Color()

function shotFromScroll(){
  const y=scrollY+innerHeight*.5; let i=0
  while(i<secs.length-1&&y>secs[i+1].offsetTop)i++
  const s=secs[i], local=clamp((y-s.offsetTop)/s.offsetHeight,0,1)
  chapter=s.dataset.s
  let A=SHOT[chapter], to=A, k=0
  if(local>.72&&i<secs.length-1){to=SHOT[secs[i+1].dataset.s];k=ease((local-.72)/.28)*.5}
  else if(local<.28&&i>0){to=SHOT[secs[i-1].dataset.s];k=(1-ease(local/.28))*.5}
  const v=A.slice(0,8).map((n,j)=>lerp(n,to[j],k))
  v[0]+=(local-.5)*(chapter==='wire'?8:22)        // la cámara nunca se para
  if(chapter==='explode')v[5]=ease(clamp((local-.08)/.4,0,1))*(1-ease(clamp((local-.8)/.18,0,1)))
  v[8]=A[8]; return v
}

let W=0,H=0,composer,bloom,useMirror=true
function size(){
  if(innerWidth===W&&Math.abs(innerHeight-H)<120)return   // la barra del móvil no redimensiona
  W=innerWidth;H=$('#gl').clientHeight||innerHeight
  renderer.setPixelRatio(dpr); renderer.setSize(W,H,false); composer?.setPixelRatio(dpr); composer?.setSize(W,H)
  cam.aspect=W/H; cam.updateProjectionMatrix()
}
addEventListener('resize',size)
size()
if(!phone){composer=new EffectComposer(renderer);composer.addPass(new RenderPass(scene,cam));bloom=new UnrealBloomPass(new THREE.Vector2(W/2,H/2),.32,.45,.98);composer.addPass(bloom);composer.addPass(new OutputPass());composer.setPixelRatio(dpr);composer.setSize(W,H)}

const parts=[]
let visible=true, last=performance.now(), slow=0, frames=0, shown=''
function frame(now){
  if(!window.__manual)requestAnimationFrame(frame)
  const dt=Math.min((now-last)/1000,.05); last=now
  // galería y vídeo (solo DOM)
  const r=works.getBoundingClientRect(), p=clamp(-r.top/(r.height-innerHeight),0,1)
  track.style.transform=`translate3d(${-p*Math.max(0,track.scrollWidth-innerWidth)}px,0,0)`
  const vr=video.getBoundingClientRect(), vk=clamp(1-vr.top/innerHeight*1.4,0,1)
  video.style.setProperty('--rx',`${(1-vk)*24}deg`); video.style.setProperty('--s',.8+vk*.2)
  $('#prog').style.transform=`scaleX(${scrollY/(document.documentElement.scrollHeight-innerHeight)})`
  const afterTop=$('#after').getBoundingClientRect().top
  $('#top').style.opacity=afterTop<60?0:1
  visible=afterTop>0
  document.body.classList.toggle('dim',afterTop<innerHeight*.35)
  if(!visible||!started)return

  const goal=shotFromScroll(); let v, mode='Render'
  if(tIntro<1){
    tIntro=Math.min(1,(now-t0)/5200)
    const k=tIntro
    const [s0,s1,s2]=INTRO, seg=k<.6?ease(k/.6):ease((k-.6)/.4), A=k<.6?s0:s1, B=k<.6?s1:s2
    v=[...A.map((n,j)=>lerp(n,B[j],seg)),0,0,0]; view=[...v]
    U.wireScan.value=lerp(3.1,-3.2,clamp(k/.42,0,1))
    U.scan.value=lerp(3.1,-3.3,ease(clamp((k-.34)/.46,0,1)))
    U.ghost.value=0
    mode=k<.45?'Wireframe':k<.82?'Shading':'Render'
    tubes.forEach((t,i)=>t.material.color.copy(U.acc.value).multiplyScalar(k>.05+i*.07?(i%2?.9:1.8):0));sky.material.uniforms.uK.value=ease(clamp((k-.5)*2,0,1))
    ring.material.opacity=clamp((k-.8)*4,0,.7)
    if(k>.55&&!bigWord){setWord('TAUGOURDEAU');bigShow=0}
    if(k>=.86)secs[0].classList.add('on')
    if(tIntro===1)finishIntro()
  }else{
    view=view.map((n,j)=>n+(goal[j]-n)*(1-Math.exp(-dt*(calm?30:4.5))))
    v=view
    const w=v[6]
    U.ghost.value=w>.02?1:0
    U.scan.value=lerp(-3.3,3.1,ease(clamp(w*1.15-.05,0,1)))
    U.wireScan.value=w>.02?-3.3:9
    if(w>.5)mode='Wireframe'; else if(v[5]>.3)mode='Breakdown'; else if(v[7]>.5)mode='Wind tunnel'
    if(goal[8]!==bigWord){if(goal[8]){setWord(goal[8]);bigShow=0}else bigWord=''}
    secs.forEach(s=>s.classList.toggle('on',s.dataset.s===chapter))
    if(chapter==='detail')count()
    tubes.forEach((t,i)=>t.material.color.copy(U.acc.value).multiplyScalar(i%2?.9:1.8)); sky.material.uniforms.uK.value=1-wireK(v); ring.material.opacity=.7*(1-v[5])
  }
  if(mode!==shown){shown=mode;$('#mode').textContent=mode}

  if(px===null){drag-=dragV;dragV*=Math.exp(-dt*4);if(chapter!=='paint')drag*=Math.exp(-dt*3)}
  const [az,el,dist,ty,tz,explode,wire,windK]=v
  const fit=Math.max(1,1.35/cam.aspect)**(.72-.14*explode)           // en vertical la cámara se aleja
  const th=THREE.MathUtils.degToRad(az+F+drag+(calm?0:mx*5)), ph=THREE.MathUtils.degToRad(clamp(el-(calm?0:my*4),2,86))
  const d=dist*fit
  cam.position.set(Math.sin(th)*Math.cos(ph)*d,ty+Math.sin(ph)*d,tz*FRONT+Math.cos(th)*Math.cos(ph)*d)
  cam.lookAt(0,ty,tz*FRONT); scene.fog.near=d+2; scene.fog.far=d+20
  // en vertical el coche sube para dejar sitio al texto
  // en ancho el coche se aparta a la derecha del texto
  side+=(((cam.aspect>1.2&&['hero','detail','paint'].includes(chapter)&&tIntro===1)?.13:0)-side)*(1-Math.exp(-dt*(calm?30:3)))
  if(cam.aspect<.8)cam.setViewOffset(W,H,0,H*(.09+.13*explode),W,H); else cam.setViewOffset(W,H,-W*side,0,W,H)

  const lift=explode
  parts.forEach(({mesh,name})=>{
    let o=boom[name]
    if(name.startsWith('05'))o=[name[3]==='i'?-1.25:1.25,0,name[4]==='a'?-.35:.35]
    if(o)mesh.position.set(o[0]*lift,o[1]*lift,o[2]*lift).add(mesh.userData.home)
  })
  wireMat.opacity=(tIntro<1?.06:.1-.06*wire)
  wireMat.visible=U.wireScan.value<8
  hall.rotation.y=THREE.MathUtils.degToRad(az+F+drag)-Math.PI*.19
  hall.visible=wire<.4&&el<35
  sky.material.uniforms.uAcc.value.copy(U.acc.value)
  wind.material.opacity=windK*.9; wind.visible=windK>.02; if(wind.visible)blow(calm?0:now/1000)
  mirror.visible=useMirror&&wire<.3

  const goalPaint=tmpC.setHex(target[0]); paint.color.lerp(goalPaint,1-Math.exp(-dt*5))
  U.acc.value.lerp(tmpC.setHex(target[1]),1-Math.exp(-dt*5)); rim.color.copy(U.acc.value); wireMat.color.copy(U.acc.value); ring.material.color.copy(U.acc.value)
  scene.background.lerp(tmpC.setHex(target[2]),1-Math.exp(-dt*3)); scene.fog.color.copy(scene.background)
  const css=U.acc.value.getHexString(); if(document.documentElement.dataset.a!==css){document.documentElement.dataset.a=css;document.documentElement.style.setProperty('--acc','#'+css)}
  if(sweep){const k=(now-sweep)/900; if(k>=1){sweep=0;if(tIntro===1&&wire<.02)U.scan.value=-3.3}else if(wire<.02)U.scan.value=lerp(3.1,-3.3,ease(k)),U.wireScan.value=-3.3}

  placeWord(dt)
  composer?composer.render():renderer.render(scene,cam)

  // si el aparato no llega, se quita peso solo
  if(tIntro===1&&++frames>30){slow=slow*.95+dt*.05; if(slow>.028&&frames>90){frames=31; if(composer){composer=null}else if(dpr>1){dpr=1;W=0;size()}else useMirror=false; slow=.016}}
}
function finishIntro(){U.scan.value=-3.3;U.wireScan.value=9;secs[0].classList.add('on');if(!bigWord)setWord('TAUGOURDEAU');document.fonts.ready.then(()=>{for(const k in words)delete words[k];if(bigWord)setWord(bigWord)})}

new GLTFLoader().load('coche.glb',g=>{
  const src=[...g.scene.children]
  for(const node of src){
    let mesh;node.traverse(o=>{if(o.isMesh)mesh=o})
    const name=node.name.replace(/[^0-9a-z_]/gi,'')
    node.updateMatrixWorld(true)
    const holder=new THREE.Group(); holder.add(node); car.add(holder)
    mesh.material=matFor(name); mesh.frustumCulled=false
    const w=new THREE.Mesh(mesh.geometry,wireMat); w.frustumCulled=false; mesh.add(w)
    const m=holder.clone(true); m.traverse(o=>{if(o.material===wireMat)o.visible=false}); mirror.add(m)
    holder.userData.home=new THREE.Vector3(); m.userData.home=new THREE.Vector3()
    parts.push({mesh:holder,name},{mesh:m,name})
  }
  $('#load').classList.add('fin')
  started=true; t0=performance.now(); if(calm){tIntro=1;finishIntro()}
  if(scrollY>40){tIntro=1;finishIntro()}
  window.__ready=true
},e=>{if(e.total)$('#pct').textContent=Math.round(e.loaded/e.total*100)},err=>{console.error(err);$('#load').classList.add('fin');$('#nogl').style.display='block';secs.forEach(s=>s.classList.add('on'))})
window.__frame=frame; window.__skip=ms=>{t0=performance.now()-ms;tIntro=ms>=5200?1:ms/5200;if(tIntro===1)finishIntro()}
requestAnimationFrame(frame)
