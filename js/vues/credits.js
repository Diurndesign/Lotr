/* Vue « Crédits » : chaque portrait avec son auteur, sa licence et sa page d'origine. */
import {$,esc} from "../core.js";
import {PP} from "../data/personnages.js";
import {portrait,portraitOf,ficheHash} from "../ui.js";
import {PORTRAITS,FILMP} from "../data/portraits.js";

export function initCredits(){
  const inPP=new Set(PP.map(p=>p[0]));
  const names=[...PP.map(p=>p[0]).filter(n=>portraitOf(n)),...Object.keys({...PORTRAITS,...FILMP}).filter(n=>!inPP.has(n))];
  const rows=names.map(n=>{const p=[n],c=portraitOf(n),href=inPP.has(n)?ficheHash(n):"#dieux";
    const src=c.yt?`https://www.youtube.com/watch?v=${c.yt}`:c.s;
    const work=c.ai?`Portrait original<br><span class="small">Généré avec Figma AI pour ce site</span>`
      :`<a href="${esc(src)}" target="_blank" rel="noopener">${esc(c.yt?c.film+" · « "+c.t+" »":c.t)}</a><br><span class="small">${esc(c.a)}</span>`;
    const lic=c.ai?`Image générée par IA, aucune illustration libre n’existant pour ce personnage`
      :c.yt?`Extrait officiel publié sur YouTube, affiché depuis YouTube`:`<a href="${esc(c.u)}" target="_blank" rel="noopener">${esc(c.l)}</a>`;
    return `<tr><td>${portrait(p[0],{cls:"mini",sizes:"48px"})}</td><td><a href="${href}">${esc(p[0])}</a></td><td>${work}</td><td>${lic}</td></tr>`});
  $("#credits").innerHTML=rows.join("")||`<tr><td colspan="4" class="small">Aucun portrait pour l'instant.</td></tr>`;
}
