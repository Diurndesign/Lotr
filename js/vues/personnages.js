/* Vue « Personnages » : galerie illustrée filtrable et fiche détaillée (dialog).
   Adresse profonde : #personnages/gandalf ouvre directement la fiche. */
import {$,$$,esc,nrm,slug,hashArg,curView,navigate,onShow,addSearch,transition,reduced,goto} from "../core.js";
import {PP,PPK} from "../data/personnages.js";
import {nbrs,egoGo} from "./peuples.js";
import {portrait,portraitOf,creditLine,ficheHash} from "../ui.js";
import {scenesOf,sceneThumbs} from "./films.js";

let grp="tous",q="",openName=null;
const BY_SLUG=new Map(PP.map(p=>[slug(p[0]),p]));
const visible=p=>(grp==="tous"||p[1]===grp)&&(!q||nrm(p[0]+" "+p[2]).includes(q));

function chips(){
  const n=k=>k==="tous"?PP.length:PP.filter(p=>p[1]===k).length;
  $("#gfilter").innerHTML=["tous",...Object.keys(PPK)].map(k=>`<button class="chip" type="button" data-g="${k}" aria-pressed="${k===grp}">${k==="tous"?"Tous":PPK[k]} <span class="c">${n(k)}</span></button>`).join("");
}
function grid(){
  $("#gallery").innerHTML=PP.map((p,i)=>`<li data-i="${i}"><button class="pc" type="button" data-pp="${esc(p[0])}" aria-haspopup="dialog">${portrait(p[0],{sizes:"(max-width:520px) 50vw, (max-width:1100px) 33vw, 260px"})}<span class="glare"></span>${(n=>n?`<span class="onfilm" title="${n} scène${n>1?"s":""} des films"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.5v9l7.5-4.5z"/></svg>${n}</span>`:"")(scenesOf(p[0]).length)}<span class="cap"><b>${esc(p[0])}</b><span>${esc(PPK[p[1]])}</span><em>${esc(p[2])}</em></span></button></li>`).join("");
}
/* Filtrer : chaque carte visible porte un nom de transition le temps du filtrage, elles glissent à leur nouvelle place. */
function apply(animate=true){
  const lis=$$("#gallery li"),run=()=>{let n=0;lis.forEach(li=>{const on=visible(PP[+li.dataset.i]);li.hidden=!on;if(on)n++});
    $("#gcount").textContent=n===PP.length?`${n} personnages`:`${n} sur ${PP.length} personnages`;
    $(".gempty")?.remove();if(!n)$("#gallery").insertAdjacentHTML("afterend",`<p class="gempty">Personne ne répond à « ${esc($("#gq").value)} ». Essayez un surnom ou un autre peuple.</p>`)};
  if(!animate||reduced||!document.startViewTransition||lis.length>80){run();return}
  const tag=()=>lis.forEach(li=>li.style.viewTransitionName=li.hidden?"none":"pc"+li.dataset.i);
  tag();
  const t=document.startViewTransition(()=>{run();tag()});
  t.finished.finally(()=>lis.forEach(li=>li.style.viewTransitionName=""));
}

/* ---------- Fiche ---------- */
function fiche(name){
  const i=PP.findIndex(p=>p[0]===name);if(i<0)return;const p=PP[i],pt=portraitOf(name),rel=nbrs(name);
  const prev=PP[(i-1+PP.length)%PP.length][0],next=PP[(i+1)%PP.length][0];
  const d=$("#dlg");
  d.innerHTML=`<button class="x" type="button" data-close aria-label="Fermer la fiche">×</button><div class="in">${portrait(name,{cls:"big",sizes:"(max-width:760px) 94vw, 480px",eager:true,vt:"fiche-ph"})}<div class="body">
    <p class="eyebrow">${esc(PPK[p[1]])}</p><h3 id="dlgt">${esc(p[0])}</h3><p class="alias">${esc(p[2])}</p><p>${esc(p[3])}</p>
    ${(()=>{const L=scenesOf(p[0]);return L.length?`<p class="k" style="margin-top:18px">À l'écran · ${L.length} scène${L.length>1?"s":""}</p>${sceneThumbs(L,8)}`:""})()}
    ${rel.length?`<p class="k" style="margin-top:18px">Ses liens (${rel.length})</p><ul class="rels">${rel.map(([n,r])=>`<li><a class="linkp" href="${ficheHash(n)}">${esc(n)}</a> <span class="small">${esc(r)}</span></li>`).join("")}</ul>`:""}
    <div class="btnrow" style="margin-top:18px"><button class="btn" type="button" data-ego="${esc(p[0])}">Voir dans la toile des liens</button></div>
    ${pt?creditLine(pt):`<p class="credit">Aucune illustration libre ni image de film pour ce personnage pour l'instant.</p>`}
    <div class="nav2"><a class="chip" href="${ficheHash(prev)}" aria-label="Personnage précédent : ${esc(prev)}">← ${esc(prev)}</a><a class="chip" href="${ficheHash(next)}" aria-label="Personnage suivant : ${esc(next)}">${esc(next)} →</a></div>
  </div></div>`;
}
function openFiche(name,fromCard){
  const d=$("#dlg"),first=!d.open;openName=name;
  const card=fromCard?.querySelector(".ph");
  const go=()=>{if(card)card.style.viewTransitionName="";fiche(name);if(first)d.showModal();d.querySelector(".body").scrollTop=0};
  if(card&&first&&!reduced&&document.startViewTransition){card.style.viewTransitionName="fiche-ph";document.startViewTransition(go)}
  else if(!first&&!reduced&&document.startViewTransition)document.startViewTransition(go);
  else go();
}
function closeFiche(){
  const d=$("#dlg");if(!d.open)return;openName=null;
  if(reduced){d.close();return}
  d.classList.add("closing");setTimeout(()=>{d.classList.remove("closing");d.close()},280);
}
/* La fiche suit l'adresse : #personnages/slug l'ouvre, #personnages la ferme (le bouton Retour aussi). */
function sync(same=true){
  if(curView()!=="personnages"){if($("#dlg").open)closeFiche();return}
  const p=BY_SLUG.get(hashArg());
  if(p){if(openName!==p[0])openFiche(p[0],same?$(`#gallery .pc[data-pp="${CSS.escape(p[0])}"]`):null)}
  else closeFiche();
}

export function initPersonnages(){
  chips();grid();apply(false);
  $("#gfilter").addEventListener("click",e=>{const b=e.target.closest("[data-g]");if(!b||b.dataset.g===grp)return;grp=b.dataset.g;$$("#gfilter .chip").forEach(c=>c.setAttribute("aria-pressed",c.dataset.g===grp));apply()});
  let tm;$("#gq").addEventListener("input",e=>{clearTimeout(tm);tm=setTimeout(()=>{q=nrm(e.target.value.trim());apply(!q||q.length>1)},140)});
  $("#gallery").addEventListener("click",e=>{const b=e.target.closest(".pc");if(!b)return;history.pushState(null,"",ficheHash(b.dataset.pp));openFiche(b.dataset.pp,b)});
  const d=$("#dlg");
  d.addEventListener("click",e=>{
    if(e.target===d||e.target.closest("[data-close]")){history.replaceState(null,"","#personnages");closeFiche();return}
    const a=e.target.closest("a[href^='#personnages/']");if(a){e.preventDefault();e.stopPropagation();history.pushState(null,"",a.getAttribute("href"));sync();return}
    const g=e.target.closest("[data-ego]");if(g){const n=g.dataset.ego;d.close();openName=null;goto("peuples",()=>egoGo(n))}
  });
  d.addEventListener("cancel",e=>{e.preventDefault();history.replaceState(null,"","#personnages");closeFiche()});
  addEventListener("viewchange",e=>{if(e.detail!=="personnages"&&d.open){openName=null;d.close()}});
  PP.forEach(p=>addSearch(p[0],"Personnage",p[2]+" "+p[3],()=>navigate(ficheHash(p[0])),p[0]));
}
onShow("personnages",same=>sync(same));
