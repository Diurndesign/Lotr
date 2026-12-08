/* Outils partagés par toutes les vues.
   Chaque vue s'enregistre avec onShow("nom", fonction) et ajoute ses entrées à la recherche avec addSearch(). */
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const nrm=s=>String(s).normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
let _sd=7;
const seed=n=>{_sd=n};
const rnd=()=>(_sd=_sd*16807%2147483647)/2147483647;
const rr=(a,b)=>a+rnd()*(b-a);
const star4=(x,y,r)=>`M${x} ${y-r}L${x+r*.22} ${y-r*.22}L${x+r} ${y}L${x+r*.22} ${y+r*.22}L${x} ${y+r}L${x-r*.22} ${y+r*.22}L${x-r} ${y}L${x-r*.22} ${y-r*.22}Z`;
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;

const VIEWS=["monde","creation","dieux","peuples","objets","histoire","lignees","langues","scenes","tolkien","quiz"];
const SHOW={};
const onShow=(v,f)=>{SHOW[v]=f};
const curView=()=>VIEWS.includes(location.hash.slice(1))?location.hash.slice(1):"monde";
function show(){
  const v=curView();
  $$(".view").forEach(s=>s.hidden=s.dataset.v!==v);
  $$("#tabs a").forEach(a=>{if(a.getAttribute("href")==="#"+v){a.setAttribute("aria-current","page");a.scrollIntoView({block:"nearest",inline:"nearest"})}else a.removeAttribute("aria-current")});
  if(SHOW[v])SHOW[v]();
}
/* Aller à une vue puis lancer une action (zoomer sur un lieu, centrer un personnage…). */
function goto(v,fn){
  if(curView()!==v){history.pushState(null,"","#"+v)}
  show();
  if(fn)requestAnimationFrame(()=>fn());
}
function flash(el){if(!el)return;el.scrollIntoView({block:"center"});el.classList.remove("flash");void el.offsetWidth;el.classList.add("flash")}

/* Index de recherche : [libellé, type, texte cherchable, action] */
const SEARCH=[];
const addSearch=(label,kind,text,fn)=>SEARCH.push([label,kind,nrm(label+" "+text),fn]);
