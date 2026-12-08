/* Composants d'interface partagés : portrait d'un personnage (illustration ou silhouette de repli). */
import {esc,slug} from "./core.js";
import {PORTRAITS} from "./data/portraits.js";
import {PP} from "./data/personnages.js";

/* Boîte de chaque silhouette de index.html, pour l'afficher seule dans un <svg>. */
const BOX={hob:"0 0 50 110",elf:"0 0 60 200",man:"0 0 60 190",dun:"0 0 60 195",dwarf:"0 0 92 140",orc:"0 0 80 160",troll:"0 0 140 300",ent:"0 0 150 430",ain:"0 -6 80 216",spectre:"0 0 70 190",eagle:"0 0 200 80",dragon:"0 0 200 100",spider:"0 0 120 70"};
const WIDE=new Set(["eagle","dragon","spider"]);

export const DUN=new Set(["Aragorn II","Elendil","Isildur","Elros Tar-Minyatur","Ar-Pharazôn","Boromir","Faramir","Denethor II"]);
export const OVR={"Sylvebarbe":"ent","Gwaihir":"eagle","Arachné":"spider","Glaurung":"dragon","Smaug":"dragon","Le Roi-Sorcier":"spectre","Tom Bombadil":"man"};
export const symOf=n=>{if(OVR[n])return OVR[n];if(DUN.has(n))return "dun";const p=PP.find(q=>q[0]===n);return ({ainur:"ain",elfe:"elf",homme:"man",hobbit:"hob",nain:"dwarf",autre:"man"})[p?p[1]:"autre"]};
export const portraitOf=name=>PORTRAITS[name]||null;
export const imgSrc=(p,w)=>`img/portraits/${p.f}-${w}.webp`;

export function silhouette(name){
  const k=symOf(name);
  return `<svg viewBox="${BOX[k]||BOX.man}" aria-hidden="true" fill="currentColor"${WIDE.has(k)?' style="height:auto;width:84%;bottom:22%"':""}><use href="#${k}"/></svg>`;
}

/* Renvoie le HTML d'un portrait. sizes : largeur d'affichage pour le choix 400/800 px. */
export function portrait(name,{cls="",sizes="(max-width:600px) 50vw, 260px",eager=false,credit=false,vt=""}={}){
  const p=portraitOf(name);
  const vtn=vt?` style="view-transition-name:${vt}"`:"";
  if(!p)return `<div class="ph ${cls}"${vtn}>${silhouette(name)}</div>`;
  const h=Math.round(400*p.h/p.w);
  return `<div class="ph ${cls}"${vtn}><img src="${imgSrc(p,400)}" srcset="${imgSrc(p,400)} 400w, ${imgSrc(p,800)} 800w" sizes="${sizes}" width="400" height="${h}" alt="${esc(name)}, illustration de ${esc(p.a)}" loading="${eager?"eager":"lazy"}" decoding="async" style="object-position:${p.pos||"50% 25%"}" onload="this.classList.add('ok')">${credit?creditLine(p):""}</div>`;
}
export const creditLine=p=>`<p class="credit">Illustration : <a href="${esc(p.s)}" target="_blank" rel="noopener">${esc(p.a)}</a>, <a href="${esc(p.u)}" target="_blank" rel="noopener">${esc(p.l)}</a></p>`;
export const ficheHash=name=>"#personnages/"+slug(name);
