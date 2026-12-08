/* Composants d'interface partagés : portrait d'un personnage.
   Deux sources : une illustration libre (Wikimedia Commons, hébergée ici en WebP)
   ou l'image officielle d'un extrait de film (vignette YouTube du studio, affichée depuis YouTube). */
import {esc,slug} from "./core.js";
import {PORTRAITS,FILMP} from "./data/portraits.js";
import {PP} from "./data/personnages.js";
import {yt} from "./data/films.js";

export const DUN=new Set(["Aragorn II","Elendil","Isildur","Elros Tar-Minyatur","Ar-Pharazôn","Boromir","Faramir","Denethor II"]);
export const portraitOf=name=>PORTRAITS[name]||FILMP[name]||null;
/* Adresse de l'image : w ≤ 200 donne une vignette légère (recherche, toile des liens). */
export const imgSrc=(p,w)=>p.yt?yt(p.yt,w<=200?"mqdefault":"maxresdefault"):p.r?p.r[w<=400?0:1]:`img/portraits/${p.f}-${w<=400?400:800}.webp`;
const peopleOf=n=>(PP.find(q=>q[0]===n)||[])[1]||"autre";
export const initials=n=>n.replace(/^(Le |La )/,"").split(/[\s/-]+/).filter(Boolean).slice(0,2).map(w=>w[0]).join("");

/* Renvoie le HTML d'un portrait. sizes : largeur d'affichage pour le choix 400/800 px. */
export function portrait(name,{cls="",sizes="(max-width:600px) 50vw, 260px",eager=false,credit=false,vt=""}={}){
  const p=portraitOf(name);
  const vtn=vt?` style="view-transition-name:${vt}"`:"";
  const load=`loading="${eager?"eager":"lazy"}" decoding="async" onload="this.classList.add('ok')"`;
  if(!p)return `<div class="ph none ${cls} g-${peopleOf(name)}"${vtn}><span class="ini" aria-hidden="true">${esc(initials(name))}</span></div>`;
  if(p.yt){
    const fb=yt(p.yt,"hqdefault").replace("/vi_webp/","/vi/").replace(".webp",".jpg");
    return `<div class="ph film ${cls}"${vtn}><img src="${imgSrc(p,800)}" alt="${esc(name)} dans ${esc(p.film)}" ${load} onerror="this.onerror=null;this.src='${fb}'" style="object-position:${p.pos||"50% 30%"}"><span class="ftag">Film</span>${credit?creditLine(p):""}</div>`;
  }
  const h=Math.round(400*p.h/p.w);
  return `<div class="ph ${cls}"${vtn}><img src="${imgSrc(p,400)}" srcset="${imgSrc(p,400)} 400w, ${imgSrc(p,800)} 800w" sizes="${sizes}" width="400" height="${h}" alt="${esc(name)}, ${p.ai?"portrait peint":"illustration de "+esc(p.a)}" ${load} style="object-position:${p.pos||"50% 25%"}">${credit?creditLine(p):""}</div>`;
}
export const creditLine=p=>p.yt
  ?`<p class="credit">Image : <a href="https://www.youtube.com/watch?v=${esc(p.yt)}" target="_blank" rel="noopener">${esc(p.film)}, « ${esc(p.t)} »</a>, extrait officiel © ${esc(p.a)}</p>`
  :p.ai?`<p class="credit">Portrait original peint par IA (Figma AI) pour ce site : aucune illustration libre de ce personnage n’existe.</p>`
  :`<p class="credit">Illustration : <a href="${esc(p.s)}" target="_blank" rel="noopener">${esc(p.a)}</a>, <a href="${esc(p.u)}" target="_blank" rel="noopener">${esc(p.l)}</a></p>`;
export const ficheHash=name=>"#personnages/"+slug(name);
