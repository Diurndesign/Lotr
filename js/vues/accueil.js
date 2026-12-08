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
 ["histoire","Chronologie","Les Âges du monde à leur vraie durée, des Arbres à la Quatrième Ère.",`<path d="M20 180H280" stroke="#140907" stroke-width="4"/><g>${[40,80,150,230,262].map((x,i)=>`<circle cx="${x}" cy="180" r="${8+i%2*4}"/>`).join("")}</g><circle cx="230" cy="80" r="30" fill="url(#glow)"/>`],
 ["lignees","Lignées","Les arbres généalogiques des Elfes, des rois et des Hobbits.",`<path d="M150 240V150M150 150L90 100M150 150L210 100M90 100L60 60M90 100L120 60M210 100L240 60" stroke="#140907" stroke-width="6" fill="none"/><g>${[[150,150],[90,100],[210,100],[60,60],[120,60],[240,60]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="11"/>`).join("")}</g>`],
 ["langues","Langues","Quenya, sindarin, khuzdul : un lexique dans les deux sens.",`<text x="150" y="160" text-anchor="middle" font-size="96" fill="#140907" stroke="none" style="font-family:'IM Fell English',serif">Ai na</text>`],
 ["scenes","Scènes","Les grandes scènes et leurs dialogues, racontés avec leur contexte.",`<use href="#hob" x="70" y="130" width="50" height="110"/><use href="#ain" x="170" y="40" width="76" height="200"/>`],
 ["tolkien","Tolkien","La vie du philologue d'Oxford, ses anecdotes et sa bibliographie.",`<path d="M80 230h140v-8H80z"/><path d="M100 222V120h100v102z" opacity=".9"/><path d="M200 120l30-40" stroke="#140907" stroke-width="5"/>`],
 ["quiz","Quiz","Êtes-vous un sage du Conseil ? Testez ce que vous savez.",`<text x="150" y="190" text-anchor="middle" font-size="150" fill="#140907" stroke="none" style="font-family:'IM Fell English',serif">?</text>`]
];
const ROMAN=["I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII"];

export function initAccueil(){
  layers();title();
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
