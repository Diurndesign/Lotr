/* Outils partagés par toutes les vues.
   Chaque vue s'enregistre avec onShow("nom", fonction) et ajoute ses entrées à la recherche avec addSearch(). */
export const $=s=>document.querySelector(s);
export const $$=s=>[...document.querySelectorAll(s)];
export const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export const nrm=s=>String(s).normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
export let _sd=7;
export const seed=n=>{_sd=n};
export const rnd=()=>(_sd=_sd*16807%2147483647)/2147483647;
export const rr=(a,b)=>a+rnd()*(b-a);
export const star4=(x,y,r)=>`M${x} ${y-r}L${x+r*.22} ${y-r*.22}L${x+r} ${y}L${x+r*.22} ${y+r*.22}L${x} ${y+r}L${x-r*.22} ${y+r*.22}L${x-r} ${y}L${x-r*.22} ${y-r*.22}Z`;
export const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
/* Mode allégé : téléphones, petites machines ou économiseur de données. Les décors animés en continu s'arrêtent. */
export const lite=matchMedia("(pointer:coarse)").matches||(navigator.hardwareConcurrency||8)<=4||!!navigator.connection?.saveData;
if(lite)document.documentElement.classList.add("lite");

export const VIEWS=["accueil","monde","creation","dieux","personnages","peuples","objets","films","histoire","lignees","langues","scenes","tolkien","quiz","credits"];
const TITLES={accueil:"",monde:"Le monde",creation:"La création",dieux:"Les dieux",personnages:"Personnages",peuples:"Qui est qui",objets:"Les objets",films:"Les films",histoire:"Chronologie",lignees:"Lignées",langues:"Langues",scenes:"Scènes",tolkien:"Tolkien",quiz:"Quiz",credits:"Crédits"};
export const SHOW={};
export const onShow=(v,f)=>{SHOW[v]=f};
/* L'adresse a la forme #vue ou #vue/argument (ex. #personnages/gandalf). */
const route=()=>location.hash.slice(1).split("/");
export const curView=()=>VIEWS.includes(route()[0])?route()[0]:"accueil";
export const hashArg=()=>decodeURIComponent(route()[1]||"");
export const slug=s=>nrm(s).replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
/* Construction différée : chaque vue n'est bâtie qu'au moment où on l'ouvre (ou pendant un temps mort du navigateur). */
const LAZY=new Map();
export const lazy=(views,fn)=>{const w={fn,done:false};views.forEach(v=>LAZY.set(v,w))};
const run=w=>{if(w&&!w.done){w.done=true;w.fn()}};
export const ensure=v=>run(LAZY.get(v));
export const ensureAll=()=>new Set(LAZY.values()).forEach(run);
/* Bâtit les vues restantes une à une, sans bloquer l'affichage. */
export function buildIdle(){
  const idle=window.requestIdleCallback||(f=>setTimeout(f,120));
  const step=()=>{const w=[...new Set(LAZY.values())].find(w=>!w.done);if(!w)return;run(w);idle(step,{timeout:4000})};
  setTimeout(()=>idle(step,{timeout:4000}),1500);
}
let shown="";
export function show(){
  const v=curView(),same=v===shown;shown=v;ensure(v);
  $$(".view").forEach(s=>s.hidden=s.dataset.v!==v);
  document.documentElement.dataset.view=v;
  $$("[data-nav]").forEach(a=>{if(a.getAttribute("href")==="#"+v)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
  document.title=(TITLES[v]?TITLES[v]+" · ":"")+"Le Livre Rouge de la Terre du Milieu";
  if(SHOW[v])SHOW[v](same);
  dispatchEvent(new CustomEvent("viewchange",{detail:v}));
}
/* Joue une mise à jour du DOM dans une View Transition (rideau de théâtre), avec repli instantané. */
export function transition(update){
  if(!document.startViewTransition||reduced){update();return Promise.resolve()}
  const t=document.startViewTransition(update);t.finished.catch(()=>{});
  return t.updateCallbackDone.catch(()=>{});
}
/* Change d'adresse puis de vue. Le sens (avant / arrière) oriente le rideau. */
export function navigate(hash,{replace=false,scroll=true}={}){
  if(location.hash!==hash)history[replace?"replaceState":"pushState"](null,"",hash);
  return render(scroll);
}
/* Rend la vue de l'adresse courante (après un clic, Retour, Suivant ou une adresse tapée). */
export function render(scroll=true){
  const from=VIEWS.indexOf(shown),to=VIEWS.indexOf(curView());
  if(shown&&from===to){show();return Promise.resolve()}
  const root=document.documentElement;root.dataset.dir=to<from?"back":"fwd";root.dataset.vt="page";
  dispatchEvent(new CustomEvent("beforeview",{detail:curView()}));
  const p=transition(()=>{show();if(scroll)scrollTo({top:0,behavior:"instant"})});
  p.then(()=>setTimeout(()=>delete root.dataset.vt,950));
  return p;
}
/* Aller à une vue puis lancer une action (zoomer sur un lieu, centrer un personnage…). */
export function goto(v,fn){
  navigate("#"+v).then(()=>{if(fn)requestAnimationFrame(()=>fn())});
}
export function flash(el){if(!el)return;el.scrollIntoView({block:"center"});el.classList.remove("flash");void el.offsetWidth;el.classList.add("flash")}

/* Index de recherche : [libellé, type, texte cherchable, action] */
export const SEARCH=[];
export const addSearch=(label,kind,text,fn,who="")=>SEARCH.push([label,kind,nrm(label+" "+text),fn,who]);
