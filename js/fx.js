/* Effets visuels : apparitions au défilement, cartes inclinables, lanterne, compteurs, braises du héros,
   parallaxe, en-tête et barre de lecture. Tout passe par CSS (transform/opacity, composités par le GPU)
   et un seul requestAnimationFrame par effet, suspendu dès qu'il n'est plus visible. */
import {$,$$,reduced} from "./core.js";

/* ---------- Apparitions au défilement ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{rootMargin:"0px 0px -8% 0px",threshold:.08});
const REVEAL=":is(h2,.lead,.eyebrow,.panel,.pan,.card,.lan,.chap,.stat,.sc,.tl li,.life li,.lang,.feat,.treebox,.gallery li,.intro2 p)";
export function reveal(root=document){
  if(reduced)return;
  const els=$$(".view:not([hidden]) "+REVEAL).filter(el=>!el.classList.contains("rv")&&!el.closest(".screen,.dlg,#res"));
  let i=0,last=null;
  els.forEach(el=>{
    if(el.parentElement!==last){i=0;last=el.parentElement}
    el.classList.add("rv");el.style.setProperty("--d",Math.min(i++,8));
    const r=el.getBoundingClientRect();
    if(r.top<innerHeight*.92&&r.bottom>0)requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add("in")));else io.observe(el);
  });
}

/* ---------- Cartes inclinables en 3D, avec reflet qui suit le pointeur ---------- */
export function tilt(sel){
  if(reduced||!matchMedia("(hover:hover)").matches)return;
  document.addEventListener("pointermove",e=>{
    const c=e.target.closest?.(sel);if(!c)return;
    const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
    c.style.setProperty("--ry",((x-.5)*10).toFixed(2)+"deg");c.style.setProperty("--rx",((.5-y)*8).toFixed(2)+"deg");
    c.style.setProperty("--gx",(x*100).toFixed(1)+"%");c.style.setProperty("--gy",(y*100).toFixed(1)+"%");
  },{passive:true});
  document.addEventListener("pointerout",e=>{const c=e.target.closest?.(sel);if(c&&!c.contains(e.relatedTarget)){c.style.setProperty("--rx","0deg");c.style.setProperty("--ry","0deg")}},{passive:true});
}

/* ---------- La lanterne : la lumière suit le pointeur sur les écrans de papier ---------- */
export function lantern(){
  if(!matchMedia("(hover:hover)").matches)return;
  document.addEventListener("pointermove",e=>{
    const s=e.target.closest?.(".screen");if(!s)return;
    const r=s.getBoundingClientRect();s.style.setProperty("--lx",(e.clientX-r.left)+"px");s.style.setProperty("--ly",(e.clientY-r.top)+"px");
  },{passive:true});
}

/* ---------- Compteurs qui défilent jusqu'à leur valeur ---------- */
export function counters(root){
  const ob=new IntersectionObserver(es=>es.forEach(e=>{
    if(!e.isIntersecting)return;ob.unobserve(e.target);
    const el=e.target,to=+el.dataset.to;if(reduced){el.textContent=to.toLocaleString("fr");return}
    const t0=performance.now(),D=1600;
    const step=t=>{const k=Math.min(1,(t-t0)/D),v=Math.round(to*(1-Math.pow(1-k,4)));el.textContent=v.toLocaleString("fr");if(k<1)requestAnimationFrame(step)};
    requestAnimationFrame(step);
  }),{threshold:.6});
  root.querySelectorAll("[data-to]").forEach(el=>ob.observe(el));
}

/* ---------- Braises qui montent du Mordor (canvas 2D) ---------- */
export function embers(canvas){
  if(reduced)return;
  const ctx=canvas.getContext("2d");let W=0,H=0,dpr=1,run=false,raf=0;const P=[];
  const resize=()=>{dpr=Math.min(devicePixelRatio||1,2);W=canvas.clientWidth;H=canvas.clientHeight;canvas.width=W*dpr;canvas.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)};
  const spawn=(p={})=>Object.assign(p,{x:W*(.45+Math.random()*.6),y:H+Math.random()*H*.3,r:.6+Math.random()*2.2,vy:.25+Math.random()*.9,vx:-.15+Math.random()*.3,ph:Math.random()*6.28,life:0,max:300+Math.random()*500});
  const N=()=>Math.round(Math.min(90,W/16));
  const tick=()=>{
    ctx.clearRect(0,0,W,H);ctx.globalCompositeOperation="lighter";
    while(P.length<N())P.push(spawn());
    for(const p of P){
      p.life++;p.ph+=.03;p.x+=p.vx+Math.sin(p.ph)*.35;p.y-=p.vy;
      const a=Math.sin(Math.PI*Math.min(1,p.life/p.max));
      if(p.life>p.max||p.y<-10)spawn(p);
      const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*4);
      g.addColorStop(0,`rgba(255,214,140,${.9*a})`);g.addColorStop(.35,`rgba(255,110,40,${.45*a})`);g.addColorStop(1,"rgba(255,60,20,0)");
      ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x,p.y,p.r*4,0,6.283);ctx.fill();
    }
    raf=requestAnimationFrame(tick);
  };
  const set=on=>{if(on===run)return;run=on;if(on){raf=requestAnimationFrame(tick)}else cancelAnimationFrame(raf)};
  new ResizeObserver(resize).observe(canvas);resize();
  let vis=true;new IntersectionObserver(([e])=>{vis=e.isIntersecting;set(vis&&!document.hidden)}).observe(canvas);
  document.addEventListener("visibilitychange",()=>set(vis&&!document.hidden));
}

/* ---------- Parallaxe du héros : pointeur et défilement ---------- */
export function parallax(hero){
  if(reduced)return;
  let px=0,py=0,sy=0,queued=false;
  const apply=()=>{queued=false;hero.style.setProperty("--px",px.toFixed(1)+"px");hero.style.setProperty("--py",py.toFixed(1)+"px");hero.style.setProperty("--sy",sy.toFixed(1)+"px")};
  const q=()=>{if(!queued){queued=true;requestAnimationFrame(apply)}};
  hero.addEventListener("pointermove",e=>{const r=hero.getBoundingClientRect();px=((e.clientX-r.left)/r.width-.5)*-40;py=((e.clientY-r.top)/r.height-.5)*-16;q()},{passive:true});
  addEventListener("scroll",()=>{if(hero.offsetParent===null)return;sy=Math.min(scrollY,innerHeight)*.5;q()},{passive:true});
}

/* ---------- En-tête : ombre au défilement, barre de lecture, hauteur exposée en CSS, onglet souligné ---------- */
export function chrome(){
  const top=$("#top"),prog=$("#prog"),totop=$("#totop");let queued=false;
  const upd=()=>{queued=false;const y=scrollY,max=document.documentElement.scrollHeight-innerHeight;
    top.classList.toggle("scrolled",y>8);prog.style.setProperty("--p",max>0?(y/max).toFixed(4):0);totop.classList.toggle("on",y>innerHeight*.9)};
  addEventListener("scroll",()=>{if(!queued){queued=true;requestAnimationFrame(upd)}},{passive:true});
  new ResizeObserver(()=>{document.documentElement.style.setProperty("--hh",top.offsetHeight+"px");indicator()}).observe(top);
  totop.addEventListener("click",()=>scrollTo({top:0,behavior:reduced?"auto":"smooth"}));
  $("#tabs").addEventListener("scroll",indicator,{passive:true});
  upd();
}
export function indicator(){
  const nav=$("#tabs"),ind=$("#ind"),a=nav.querySelector("a[aria-current=page]");
  if(!a){ind.style.opacity=0;return}
  ind.style.opacity=1;ind.style.width=a.offsetWidth+"px";ind.style.transform=`translateX(${a.offsetLeft}px)`;
  const l=a.offsetLeft-nav.scrollLeft,r=l+a.offsetWidth;
  if(l<0||r>nav.clientWidth)nav.scrollTo({left:a.offsetLeft-nav.clientWidth/2+a.offsetWidth/2,behavior:reduced?"auto":"smooth"});
}

/* ---------- Ouverture : l'anneau se forge, puis le rideau se lève ---------- */
export function intro(){
  const el=$("#intro");if(!el)return;
  if(reduced||sessionStorage.getItem("intro")){el.remove();return}
  sessionStorage.setItem("intro","1");
  const root=document.documentElement,t0=performance.now();root.classList.add("intro-on");
  Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,1500))]).then(()=>{
    setTimeout(()=>{el.classList.add("done");root.classList.remove("intro-on");setTimeout(()=>el.remove(),900)},Math.max(0,1300-(performance.now()-t0)));
  });
}
