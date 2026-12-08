/* Navigation « morphing ».
   Ordinateur : l'en-tête se resserre en barre flottante au défilement ; une pastille liquide glisse
   d'un onglet à l'autre (le bord qui part s'étire d'abord, l'autre suit) ; « Bibliothèque » se déploie
   depuis son bouton. Mobile : une île en haut de l'écran affiche le chapitre en cours et se transforme
   en menu complet. Toutes les formes sont animées en CSS ; le JS ne fait que mesurer. */
import {$,$$,curView,reduced} from "./core.js";

const LIB=["histoire","lignees","langues","scenes","tolkien","quiz","credits"];
const NAMES={accueil:"Accueil",monde:"Le monde",creation:"La création",dieux:"Les dieux",personnages:"Personnages",peuples:"Qui est qui",objets:"Les objets",films:"Les films",histoire:"Chronologie",lignees:"Lignées",langues:"Langues",scenes:"Scènes du livre",tolkien:"Tolkien",quiz:"Quiz",credits:"Crédits"};
const mobile=matchMedia("(max-width:1100px)");
let top,shell,nav,ind,more,lib,cur,mnav,isOpen=false,libOpen=false,lastX=-1;

/* ---------- Pastille liquide ---------- */
function moveInd(el,instant){
  if(mobile.matches)return;
  if(!el){ind.style.opacity=0;return}
  const x=el.offsetLeft,w=el.offsetWidth,R=nav.clientWidth-x-w;
  const jump=instant||lastX<0;
  ind.classList.toggle("r",x>lastX);ind.classList.toggle("l",x<lastX);ind.classList.toggle("now",jump);
  ind.style.left=x+"px";ind.style.right=R+"px";ind.style.opacity=1;lastX=x;
  if(jump){void ind.offsetWidth;ind.classList.remove("now")}
}
const active=()=>LIB.includes(curView())?more:nav.querySelector("a[aria-current=page]");
export function indicator(){moveInd(active())}

/* ---------- Bibliothèque : le panneau naît du bouton ---------- */
function setLib(on){
  libOpen=on;more.setAttribute("aria-expanded",on);
  if(on){
    const b=more.getBoundingClientRect(),t=top.getBoundingClientRect(),w=Math.min(560,innerWidth-32);
    const left=Math.max(16,Math.min(b.left+b.width/2-w/2,innerWidth-16-w));
    lib.style.width=w+"px";lib.style.left=left+"px";lib.style.top=(shell.getBoundingClientRect().bottom-t.top+8)+"px";
    lib.style.setProperty("--il",(b.left-left)+"px");lib.style.setProperty("--ir",(left+w-b.right)+"px");
  }
  lib.classList.toggle("on",on);
}

/* ---------- Île mobile ---------- */
function measure(){
  if(!mobile.matches){shell.style.removeProperty("--iw");shell.style.removeProperty("--ih");return}
  const cs=getComputedStyle(shell),pad=parseFloat(cs.paddingLeft)+parseFloat(cs.paddingRight),gap=parseFloat(cs.columnGap)||0;
  /* largeur naturelle de la ligne : logo + nom du chapitre (sans ellipse) + bouton de recherche */
  const vis=e=>e&&getComputedStyle(e).display!=="none";
  const curW=[...cur.children].filter(vis).reduce((s,e)=>s+Math.max(e.scrollWidth,e.getBoundingClientRect().width),0)+8*([...cur.children].filter(vis).length-1)+12;
  const parts=[shell.querySelector(".brand .logo").getBoundingClientRect().width,curW];if(vis($("#sbtn")))parts.push(40);
  const row=parts.reduce((s,w)=>s+w,0)+gap*(parts.length-1)+pad+4;
  if(isOpen){
    const end=mnav.offsetTop+mnav.offsetHeight+parseFloat(cs.paddingBottom)+2;
    shell.style.setProperty("--iw",Math.min(innerWidth-16,560)+"px");
    shell.style.setProperty("--ih",Math.min(innerHeight-16-(parseFloat(cs.top)||0),end)+"px");
  }else{
    shell.style.setProperty("--iw",Math.ceil(row)+"px");shell.style.setProperty("--ih","");
  }
}
function setOpen(on,focusSearch){
  if(on===isOpen&&!focusSearch)return;
  isOpen=on;top.classList.toggle("open",on);cur.setAttribute("aria-expanded",on);
  document.documentElement.classList.toggle("menu-open",on);
  if(on){shell.style.setProperty("--ih",shell.getBoundingClientRect().height+"px");requestAnimationFrame(()=>{measure();if(focusSearch)$("#gs").focus({preventScroll:true})})}
  else{$("#gs").blur();measure()}
}

/* ---------- Nom du chapitre courant : il se fond d'un titre à l'autre ---------- */
function label(v){
  const n=$("#curN"),t=NAMES[v]||"";if(n.textContent===t)return;
  n.textContent=t;n.classList.remove("swap");void n.offsetWidth;n.classList.add("swap");
  measure();
}

export function initNav(){
  top=$("#top");shell=$("#shell");nav=$("#tabs");ind=$("#ind");more=$("#more");lib=$("#lib");cur=$("#cur");mnav=$("#mnav");

  /* la pastille suit le survol, puis revient sur l'onglet actif */
  nav.addEventListener("pointerover",e=>{const a=e.target.closest("a,.more");if(a&&nav.contains(a))moveInd(a)});
  nav.addEventListener("pointerleave",()=>moveInd(active()));
  nav.addEventListener("focusin",e=>{const a=e.target.closest("a,.more");if(a)moveInd(a)});
  nav.addEventListener("focusout",()=>moveInd(active()));

  more.addEventListener("click",e=>{e.stopPropagation();setLib(!libOpen)});
  lib.addEventListener("click",e=>{if(e.target.closest("a"))setLib(false)});
  cur.addEventListener("click",()=>setOpen(!isOpen));
  $("#sbtn").addEventListener("click",()=>setOpen(true,true));
  $("#scrim").addEventListener("click",()=>setOpen(false));
  mnav.addEventListener("click",e=>{if(e.target.closest("a"))setOpen(false)});
  $("#gs").addEventListener("focus",()=>{if(mobile.matches&&!isOpen)setOpen(true)});
  new ResizeObserver(()=>{if(isOpen)measure()}).observe($("#res"));
  document.addEventListener("click",e=>{if(libOpen&&!e.target.closest("#lib,#more"))setLib(false)});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"){if(libOpen){setLib(false);more.focus()}if(isOpen){setOpen(false);cur.focus()}}});
  mobile.addEventListener("change",()=>{setOpen(false);setLib(false);measure();indicator()});
  addEventListener("resize",()=>{measure();moveInd(active(),true);if(libOpen)setLib(true)},{passive:true});

  /* défilement : en-tête flottant, île réduite quand on descend, anneau du logo = progression */
  let y0=scrollY,queued=false,lastP=-1;const root=document.documentElement,totop=$("#totop"),ring=$(".brand .logo .pr");
  const upd=()=>{queued=false;const y=scrollY,max=root.scrollHeight-innerHeight;
    top.classList.toggle("scrolled",y>24);
    const mini=mobile.matches&&!isOpen&&y>140&&y>y0;if(mini!==top.classList.contains("mini")){top.classList.toggle("mini",mini);requestAnimationFrame(measure)}
    if(Math.abs(y-y0)>6)y0=y;
    const pc=max>0?Math.round(y/max*200)/2:0;if(ring&&pc!==lastP){lastP=pc;ring.style.strokeDashoffset=100-pc}totop.classList.toggle("on",y>innerHeight*.9);
    if(libOpen&&!reduced)setLib(true);
  };
  addEventListener("scroll",()=>{if(!queued){queued=true;requestAnimationFrame(upd)}},{passive:true});
  totop.addEventListener("click",()=>scrollTo({top:0,behavior:reduced?"auto":"smooth"}));
  addEventListener("viewchange",e=>{label(e.detail);setOpen(false);setLib(false);more.classList.toggle("on",LIB.includes(e.detail));indicator()});
  document.fonts?.ready.then(()=>{measure();moveInd(active(),true)});
  upd();measure();
}
