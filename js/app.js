/* Démarrage : initialise chaque vue, la recherche globale, la navigation (liens, Retour, clavier) et les effets. */
import {$,SEARCH,esc,nrm,VIEWS,navigate,render,reduced,lazy,ensureAll,buildIdle} from "./core.js";
import {initAccueil} from "./vues/accueil.js";
import {initMonde} from "./vues/monde.js";
import {initCreation} from "./vues/creation.js";
import {initDieux,initObjets} from "./vues/dieux.js";
import {initPersonnages} from "./vues/personnages.js";
import {initPeuples} from "./vues/peuples.js";
import {initBiblio} from "./vues/bibliotheque.js";
import {initCredits} from "./vues/credits.js";
import {initFilms,initFilmsView} from "./vues/films.js";
import {portraitOf,imgSrc} from "./ui.js";
import {yt} from "./data/films.js";
import {reveal,tilt,lantern,intro} from "./fx.js";
import {initNav} from "./nav.js";

intro();
initFilms();
lazy(["accueil"],initAccueil);lazy(["monde"],initMonde);lazy(["creation"],initCreation);lazy(["dieux"],initDieux);lazy(["objets"],initObjets);
lazy(["personnages"],initPersonnages);lazy(["peuples"],initPeuples);lazy(["films"],initFilmsView);lazy(["credits"],initCredits);
lazy(["histoire","lignees","langues","scenes","tolkien","quiz"],initBiblio);

/* ---------- Navigation : les liens internes passent par le routeur (rideau), Retour / Suivant aussi ---------- */
document.addEventListener("click",e=>{
  const a=e.target.closest("a[href^='#']");
  if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;
  const h=a.getAttribute("href"),v=h.slice(1).split("/")[0];
  if(VIEWS.includes(v)){e.preventDefault();navigate(h);return}
  const t=h.length>1&&document.getElementById(h.slice(1));
  if(t){e.preventDefault();t.scrollIntoView({behavior:reduced?"auto":"smooth"});if(h==="#main")t.focus?.({preventScroll:true})}
});
addEventListener("popstate",()=>render());
addEventListener("viewchange",()=>requestAnimationFrame(()=>reveal()));

/* ---------- Recherche globale ---------- */
const gs=$("#gs"),res=$("#res");
let hits=[],cur=-1;
const close=()=>{res.innerHTML="";hits=[];cur=-1;gs.setAttribute("aria-expanded","false")};
const mark=()=>res.querySelectorAll("a").forEach((a,i)=>{a.classList.toggle("on",i===cur);if(i===cur)a.scrollIntoView({block:"nearest"})});
gs.addEventListener("focus",ensureAll,{once:true});
gs.setAttribute("role","combobox");gs.setAttribute("aria-controls","res");gs.setAttribute("aria-expanded","false");
gs.addEventListener("input",()=>{
  const q=nrm(gs.value.trim());if(q.length<2){close();return}
  hits=SEARCH.map((r,i)=>[r,i]).filter(([r])=>r[2].includes(q)).sort((a,b)=>(nrm(a[0][0]).startsWith(q)?0:1)-(nrm(b[0][0]).startsWith(q)?0:1)).slice(0,40);cur=-1;
  const th=r=>{if(r[4]?.startsWith("yt:"))return `<span class="th v" style="background-image:url(${yt(r[4].slice(3),"mqdefault")})"></span>`;const p=r[4]&&portraitOf(r[4]);return `<span class="th"${p?` style="background-image:url(${imgSrc(p,200)})${p.yt?`;background-position:${p.pos}`:""}"`:""}></span>`};
  res.innerHTML=`<div class="box" role="listbox">${hits.length?hits.map(([r,i])=>`<a href="#" role="option" data-i="${i}">${th(r)}<span class="k">${esc(r[1])}</span><span>${esc(r[0])}</span></a>`).join(""):`<p class="small" style="padding:6px 16px">Rien trouvé pour « ${esc(gs.value)} ».</p>`}</div>`;
  gs.setAttribute("aria-expanded","true");
});
const pick=i=>{const r=SEARCH[i];close();gs.value="";gs.blur();r[3]()};
gs.addEventListener("keydown",e=>{
  if(e.key==="Escape"){gs.value="";close();gs.blur()}
  else if(e.key==="ArrowDown"&&hits.length){e.preventDefault();cur=(cur+1)%hits.length;mark()}
  else if(e.key==="ArrowUp"&&hits.length){e.preventDefault();cur=(cur-1+hits.length)%hits.length;mark()}
  else if(e.key==="Enter"&&hits.length){e.preventDefault();pick(hits[Math.max(cur,0)][1])}
});
res.addEventListener("click",e=>{const a=e.target.closest("a");if(!a)return;e.preventDefault();e.stopPropagation();pick(+a.dataset.i)});
document.addEventListener("click",e=>{if(!e.target.closest("#res,.sr"))close()});
/* « / » ou Ctrl+K : chercher */
document.addEventListener("keydown",e=>{
  if((e.key==="/"&&!/input|textarea|select/i.test(document.activeElement.tagName))||(e.key==="k"&&(e.ctrlKey||e.metaKey))){e.preventDefault();gs.focus();gs.select()}
});

/* ---------- Effets ---------- */
initNav();tilt(".pc,.chap");lantern();
render(false);buildIdle();
