/* Vue « Crédits » : chaque portrait avec son auteur, sa licence et sa page d'origine. */
import {$,esc} from "../core.js";
import {PP} from "../data/personnages.js";
import {portrait,portraitOf,ficheHash} from "../ui.js";

export function initCredits(){
  const rows=PP.filter(p=>portraitOf(p[0])).map(p=>{const c=portraitOf(p[0]);
    return `<tr><td>${portrait(p[0],{cls:"mini",sizes:"48px"})}</td><td><a href="${ficheHash(p[0])}">${esc(p[0])}</a></td><td><a href="${esc(c.s)}" target="_blank" rel="noopener">${esc(c.t)}</a><br><span class="small">${esc(c.a)}</span></td><td><a href="${esc(c.u)}" target="_blank" rel="noopener">${esc(c.l)}</a></td></tr>`});
  $("#credits").innerHTML=rows.join("")||`<tr><td colspan="4" class="small">Aucun portrait pour l'instant.</td></tr>`;
}
