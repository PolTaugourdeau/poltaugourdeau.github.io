/* utilidades comunes de las 10 pruebas */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)]
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2
const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim()
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15})
$$('.rv').forEach(e=>io.observe(e))
/* lienzo a tamaño de su caja; fn(ctx,w,h,t) */
function lienzo(c,fn,{quieto=false}={}){const x=c.getContext('2d');let w=0,h=0,vis=true
  new IntersectionObserver(es=>vis=es[0].isIntersecting).observe(c)
  const fit=()=>{const d=Math.min(2,devicePixelRatio||1);w=c.clientWidth;h=c.clientHeight;c.width=w*d;c.height=h*d;x.setTransform(d,0,0,d,0,0)}
  new ResizeObserver(()=>{fit();if(quieto||calm)fn(x,w,h,4)}).observe(c);fit()
  if(quieto||calm){fn(x,w,h,4);return}
  const loop=t=>{if(vis&&w)fn(x,w,h,t/1000);requestAnimationFrame(loop)};requestAnimationFrame(loop)}
/* avance 0..1 de una sección alta con hijo pegado */
function fijar(el,fn){const up=()=>{const r=el.getBoundingClientRect();fn(clamp(-r.top/Math.max(1,r.height-innerHeight)))};addEventListener('scroll',up,{passive:true});addEventListener('resize',up);up()}
const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647
if(window.name==='visor')$$('.volver').forEach(e=>e.remove())
