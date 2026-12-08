/* Vue « Accueil » : héros animé (montagnes en parallaxe, braises, titre lettre à lettre),
   chiffres clés, chapitres illustrés et défilé de portraits. */
import {$,esc,seed,onShow} from "../core.js";
import {ridge,hills} from "./monde.js";
import {PP} from "../data/personnages.js";
import {ST} from "../data/stations.js";
import {EV} from "../data/histoire.js";
import {LX} from "../data/langues.js";
import {portrait,portraitOf,ficheHash} from "../ui.js";
import {embers,parallax,counters} from "../fx.js";
import {SCN,FILM,yt} from "../data/films.js";

/* Quatre plans de montagnes : plus ils sont proches, plus ils sont sombres et bougent. */
function layers(){
  seed(42);
  const far=ridge(0,1600,400,40,150,60).d,mid=ridge(0,1600,400,30,120,80).d;
  const near=`M0 400V250Q180 200 360 236T700 226L760 230Q900 246 1040 214L1120 120L1150 96L1176 122L1210 200Q1300 236 1400 228T1600 236V400Z`;
  const front=`M0 400V318Q120 300 260 312L560 312Q700 314 820 296T1100 300Q1300 320 1600 290V400Z`;
  const tower=`M1338 252V140l8-12l4-22l4 22l8 12v112z M1328 252h44v8h-44z`;
  const fellow=[["ain",420,80,210,.5],["man",462,60,190,.46],["elf",500,60,200,.47],["dwarf",538,80,140,.33],["hob",574,50,110,.27],["hob",600,50,110,.27],["hob",626,50,110,.26],["hob",652,50,110,.26],["man",680,60,190,.45]];
  const fig=fellow.map(([k,x,w,h,s],i)=>`<use href="#${k}" x="${x}" y="${312-h*s}" width="${w*s}" height="${h*s}" class="bob" style="animation-delay:${-i*.37}s;animation-duration:${2.6+i%3*.4}s"/>`).join("");
  const L=(k,vb,body,style="")=>`<svg viewBox="${vb}" preserveAspectRatio="xMidYMax slice" style="--k:${k};${style}" aria-hidden="true">${body}</svg>`;
  $("#layers").innerHTML=
    L(.15,"0 0 1600 400",`<path d="${far}" fill="#6a241c" opacity=".55"/>`,"bottom:22%")+
    L(.3,"0 0 1600 400",`<path d="${mid}" fill="#3c130d" opacity=".85"/><path d="M1120 400L1210 230L1236 214L1262 232L1350 400Z" fill="#2a0c0a"/><circle cx="1236" cy="214" r="34" fill="url(#fire)" class="pulse"/>`,"bottom:10%")+
    L(.55,"0 0 1600 400",`<path d="${near}" fill="#1e0907"/><path d="${tower}" fill="#1e0907"/><circle cx="1350" cy="112" r="10" fill="url(#fire)" class="pulse"/>`)+
    L(.9,"0 0 1600 400",`<path d="${front}" fill="#0f0504"/><g fill="#0f0504">${fig}</g>`);
}

/* L'inscription de l'Anneau, en lettres de feu, tourne lentement derrière le titre. */
function ring(){
  const t="Ash nazg durbatulûk · ash nazg gimbatul · ash nazg thrakatulûk · agh burzum-ishi krimpatul · ";
  $("#hero").insertAdjacentHTML("beforeend",`<div class="ring" aria-hidden="true"><svg viewBox="0 0 400 400"><defs><path id="rp" d="M200 200m-150 0a150 150 0 1 1 300 0a150 150 0 1 1-300 0"/><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1c2"/><stop offset=".5" stop-color="#ffb347"/><stop offset="1" stop-color="#ff5a1f"/></linearGradient></defs><circle cx="200" cy="200" r="168" class="band"/><circle cx="200" cy="200" r="132" class="band"/><text><textPath href="#rp" textLength="935" lengthAdjust="spacing">${t}</textPath></text></svg></div>`);
}
/* Au cinéma : une bande de scènes célèbres et une invitation à taper un mot. */
function cinema(){
  const pick=["balrog","je-ne-suis-pas-un-homme","feu-et-mort","conseil","montagne-du-destin","smeagol","feux","miroir","roi","enigmes"].map(id=>SCN.find(s=>s.id===id)).filter(Boolean);
  $("#decouvrir").insertAdjacentHTML("afterend",`<div class="band hcine"><div class="wrap"><div class="intro2"><div><p class="eyebrow">Au cinéma</p><h2>Tapez un mot, <span class="em">la scène apparaît</span></h2></div><div><p>Chaque réplique célèbre des films de Peter Jackson est reliée à son extrait officiel, à son lieu sur la carte et à sa date dans l'histoire.</p><form class="qs mini" id="hq" role="search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg><input name="q" type="search" placeholder="précieux, passer, roi…" aria-label="Chercher une réplique des films" autocomplete="off"></form></div></div>
  <ul class="hstrip">${pick.map(s=>`<li><button type="button" class="hs" data-sc="${s.id}"><img src="${yt(s.v)}" alt="" loading="lazy" decoding="async" onerror="this.src='${yt(s.v,"hqdefault")}'"><span class="ov"><span class="k">${esc(FILM[s.f].n)}</span><b>${esc(s.q?"« "+s.fr+" »":s.n)}</b></span><i class="pl"></i></button></li>`).join("")}</ul></div></div>`);
  $("#hq").addEventListener("submit",e=>{e.preventDefault();const q=e.target.q.value.trim();location.hash="#films";setTimeout(()=>{const i=$("#qq");if(i){i.value=q;i.dispatchEvent(new Event("input"));i.focus({preventScroll:true})}},450)});
}

/* Titre lettre à lettre (le texte reste lisible tel quel par les lecteurs d'écran). */
function title(){
  const h=$("#heroT"),t=h.textContent;h.setAttribute("aria-label",t);
  let i=0;h.innerHTML=t.split(" ").map(w=>`<span class="w" aria-hidden="true">${[...w].map(c=>`<span class="ch" style="--i:${i++}">${esc(c)}</span>`).join("")}</span>`).join(`<span class="sp"></span>`);
}

const CH=[
 ["monde","Le monde","La Terre du Milieu en coupe, d'Aman au Mordor. Zoomez dans chaque lieu, suivez le voyage de l'Anneau.",`<path d="M0 240L60 150L90 175L140 90L190 170L230 130L300 240Z" /><path d="M210 240V120l6-10l6 10v120z"/><circle cx="216" cy="104" r="12" fill="url(#fire)" class="pulse"/>`],
 ["creation","La création","Sept actes, de la Musique des Ainur au monde rendu rond.",`<circle cx="150" cy="110" r="54" fill="url(#glow)" class="pulse"/><path d="M60 240Q150 200 240 240Z"/><path d="M100 230V120h6v110zM194 230V120h6v110z"/><circle cx="103" cy="112" r="12" fill="url(#glow)"/><circle cx="197" cy="112" r="12" fill="url(#glow)"/>`],
 ["dieux","Les dieux","Eru, les Valar et les Maiar, chacun avec son emblème animé.",`<use href="#ain" x="110" y="40" width="80" height="210"/><circle cx="150" cy="60" r="40" fill="url(#glow)" class="pulse"/>`],
 ["personnages","Personnages",`${PP.length} figures, de Manwë à Gollum, illustrées quand une œuvre libre existe.`,`<use href="#elf" x="40" y="60" width="54" height="180"/><use href="#man" x="98" y="70" width="54" height="171"/><use href="#ain" x="150" y="48" width="70" height="190"/><use href="#dwarf" x="214" y="140" width="60" height="105"/>`],
 ["peuples","Qui est qui","Les peuples à l'échelle, puis la toile des liens entre les personnages.",`<use href="#ent" x="30" y="20" width="80" height="230"/><use href="#troll" x="120" y="110" width="62" height="133"/><use href="#hob" x="200" y="190" width="26" height="57"/><use href="#hob" x="232" y="190" width="26" height="57"/>`],
 ["objets","Les objets","Anneaux, joyaux et épées, et les mains par lesquelles ils sont passés.",`<circle cx="150" cy="130" r="56" fill="none" stroke="#140907" stroke-width="16"/><circle cx="150" cy="130" r="70" fill="url(#fire)" opacity=".5" class="pulse"/>`],
 ["films","Les films","Tapez une réplique, la scène apparaît. Six films et quarante-six scènes, du Hobbit au Retour du Roi.",`<rect x="40" y="70" width="220" height="140" rx="10"/><g fill="#f3a35a">${[0,1,2,3,4,5,6,7,8,9].map(i=>`<rect x="${52+i*21}" y="78" width="11" height="9" rx="2"/><rect x="${52+i*21}" y="193" width="11" height="9" rx="2"/>`).join("")}</g><path d="M132 112v56l48-28z" fill="#f3a35a" class="pulse"/>`],
 ["histoire","Chronologie","Les Âges du monde à leur vraie durée, des Arbres à la Quatrième Ère.",`<path d="M20 180H280" stroke="#140907" stroke-width="4"/><g>${[40,80,150,230,262].map((x,i)=>`<circle cx="${x}" cy="180" r="${8+i%2*4}"/>`).join("")}</g><circle cx="230" cy="80" r="30" fill="url(#glow)"/>`],
 ["lignees","Lignées","Les arbres généalogiques des Elfes, des rois et des Hobbits.",`<path d="M150 240V150M150 150L90 100M150 150L210 100M90 100L60 60M90 100L120 60M210 100L240 60" stroke="#140907" stroke-width="6" fill="none"/><g>${[[150,150],[90,100],[210,100],[60,60],[120,60],[240,60]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="11"/>`).join("")}</g>`],
 ["langues","Langues","Quenya, sindarin, khuzdul : un lexique dans les deux sens.",`<text x="150" y="160" text-anchor="middle" font-size="96" fill="#140907" stroke="none" style="font-family:'IM Fell English',serif">Ai na</text>`],
 ["scenes","Scènes","Les grandes scènes et leurs dialogues, racontés avec leur contexte.",`<use href="#hob" x="70" y="130" width="50" height="110"/><use href="#ain" x="170" y="40" width="76" height="200"/>`],
 ["tolkien","Tolkien","La vie du philologue d'Oxford, ses anecdotes et sa bibliographie.",`<path d="M80 230h140v-8H80z"/><path d="M100 222V120h100v102z" opacity=".9"/><path d="M200 120l30-40" stroke="#140907" stroke-width="5"/>`],
 ["quiz","Quiz","Êtes-vous un sage du Conseil ? Testez ce que vous savez.",`<text x="150" y="190" text-anchor="middle" font-size="150" fill="#140907" stroke="none" style="font-family:'IM Fell English',serif">?</text>`]
];
const ROMAN=["I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII","XIII"];

export function initAccueil(){
  layers();title();ring();cinema();
  embers($("#embers"));parallax($("#hero"));
  const ill=PP.filter(p=>portraitOf(p[0])).length;
  document.querySelectorAll("[data-ppn]").forEach(e=>e.textContent=PP.length);
  $("#stats").innerHTML=[[PP.length,"personnages"],[ST.length,"lieux du monde"],[EV.length,"événements datés"],[LX.length,"mots des langues"]].map(([n,l])=>`<div class="stat rv"><b data-to="${n}">0</b><span>${l}</span></div>`).join("");
  counters($("#stats"));
  $("#chapters").innerHTML=CH.map(([v,t,d,art],i)=>`<li><a class="chap" href="#${v}"><div class="art"><svg viewBox="0 0 300 250" preserveAspectRatio="xMidYMax meet" fill="#140907">${art}</svg></div><div class="txt"><span class="n">${ROMAN[i]}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></div></a></li>`).join("");
  const pick=PP.filter(p=>portraitOf(p[0])).concat(PP.filter(p=>!portraitOf(p[0]))).slice(0,Math.max(18,ill));
  const items=pick.map(p=>`<a class="mq" href="${ficheHash(p[0])}" tabindex="-1">${portrait(p[0],{sizes:"170px"})}<b>${esc(p[0])}</b></a>`).join("");
  $("#marquee").innerHTML=`<div class="track">${items}${items.replace(/<a class="mq"/g,'<a class="mq" aria-hidden="true"')}</div>`;
}
onShow("accueil",()=>{});
