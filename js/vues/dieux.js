/* Vue « Les dieux » et vue « Les objets » : un grand écran animé en tête, une grille de lanternes en dessous. */
import {$,$$,addSearch,esc,goto,reduced} from "../core.js";
import {GODS} from "../data/dieux.js";
import {OBJ} from "../data/objets.js";
import {EMB,em} from "./emblemes.js";
import {portrait,portraitOf} from "../ui.js";
/* Une puissance a un portrait (illustration libre, film ou portrait peint) : on le montre ; sinon son emblème. */
const ALIAS={"Melkor":"Melkor / Morgoth","Olórin":"Gandalf","Curumo":"Saroumane","Aiwendil":"Radagast le Brun"};
const who=g=>ALIAS[g[1]]||g[1];
const art=(g,big)=>portraitOf(who(g))?portrait(who(g),{cls:big?"gp":"gp mini",sizes:big?"(max-width:760px) 90vw, 420px":"110px",credit:big}):em(EMB[g[0]]);
export const GROUPS={Eru:"L'Unique",Aratar:"Aratar, les Hauts d'Arda",Valar:"Valar",Valier:"Valier, les Reines",Maiar:"Maiar",Déchu:"Le Vala déchu"};
export let godI=1;
export function godFeat(i){
  godI=i;const g=GODS[i],el=$("#gfeat");
  el.innerHTML=`<div class="screen fade${portraitOf(who(g))?" has-pic":""}">${art(g,true)}</div><div class="panel fade"><div class="k">${esc(GROUPS[g[3]]||g[3])}</div><h3>${esc(g[1])}</h3><p class="small">${esc(g[2])}</p><dl><dt>Domaine</dt><dd>${esc(g[4])}</dd><dt>Demeure</dt><dd>${esc(g[5])}</dd><dt>Conjoint</dt><dd>${esc(g[6])}</dd></dl><p>${esc(g[7])}</p><div class="btnrow"><button class="chip" id="gprev" type="button">← Précédent</button><button class="chip" id="gnext" type="button">Suivant →</button></div></div>`;
  $$("#ggrid .lan").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.i===i));
}
export function initDieux(){
  $("#ghier").innerHTML=`<div><b>Eru Ilúvatar</b>, l'Unique, hors du monde<div><b>Les Ainur</b>, esprits nés de sa pensée, qui chantent la Grande Musique<div><b>Les Valar</b> : quatorze puissances entrées dans le monde, dont huit Aratar plus grands que les autres. <b>Les Maiar</b> : leurs serviteurs, innombrables, parmi lesquels les Istari, Melian, Sauron et les Balrogs.</div></div></div>`;
  $("#ggrid").innerHTML=GODS.map((g,i)=>`<button class="lan" type="button" data-i="${i}"><span class="disc">${art(g,false)}</span><b>${esc(g[1].replace(/^Les /,"").split(" ")[0])}</b><span>${esc(GROUPS[g[3]]||g[3])}</span></button>`).join("");
  $("#ggrid").addEventListener("click",e=>{const b=e.target.closest(".lan");if(b){godFeat(+b.dataset.i);$("#gfeat").scrollIntoView({behavior:reduced?"auto":"smooth",block:"start"})}});
  $("#gfeat").addEventListener("click",e=>{if(e.target.id==="gprev")godFeat((godI-1+GODS.length)%GODS.length);if(e.target.id==="gnext")godFeat((godI+1)%GODS.length)});
  GODS.forEach((g,i)=>addSearch(g[1],"Puissance",g[2]+" "+g[4],()=>goto("dieux",()=>godFeat(i))));
  godFeat(1);
}
export let objI=0;
export function objFeat(i){
  objI=i;const o=OBJ[i],el=$("#ofeat");
  el.innerHTML=`<div class="screen fade">${em(EMB[o[0]])}</div><div class="panel fade"><div class="k">${esc(o[2])}</div><h3>${esc(o[1])}</h3><p>${esc(o[3])}</p><div class="k">Les mains par lesquelles il est passé</div><ol class="chain">${o[4].map(x=>`<li>${esc(x)}</li>`).join("")}</ol><div class="btnrow"><button class="chip" id="oprev" type="button">← Précédent</button><button class="chip" id="onext" type="button">Suivant →</button></div></div>`;
  $$("#ogrid .lan").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.i===i));
}
export function initObjets(){
  $("#ogrid").innerHTML=OBJ.map((o,i)=>`<button class="lan" type="button" data-i="${i}"><span class="disc">${em(EMB[o[0]])}</span><b>${esc(o[1])}</b><span>${esc(o[2])}</span></button>`).join("");
  $("#ogrid").addEventListener("click",e=>{const b=e.target.closest(".lan");if(b){objFeat(+b.dataset.i);$("#ofeat").scrollIntoView({behavior:reduced?"auto":"smooth",block:"start"})}});
  $("#ofeat").addEventListener("click",e=>{if(e.target.id==="oprev")objFeat((objI-1+OBJ.length)%OBJ.length);if(e.target.id==="onext")objFeat((objI+1)%OBJ.length)});
  OBJ.forEach((o,i)=>addSearch(o[1],"Objet",o[2]+" "+o[3],()=>goto("objets",()=>objFeat(i))));
  objFeat(0);
}
