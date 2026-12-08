/* Vue « Qui est qui » : les peuples à l'échelle, puis la toile des liens centrée sur un personnage. */
import {$,$$,addSearch,esc,goto,onShow,reduced} from "../core.js";
import {PP,PPK} from "../data/personnages.js";
import {LINE} from "../data/peuples.js";
import {RELS} from "../data/relations.js";
import {DUN,portrait,portraitOf,imgSrc,ficheHash,initials} from "../ui.js";
import {yt} from "../data/films.js";
/* Chaque peuple est montré par un de ses visages, à sa taille réelle : 100 px pour un mètre. */
const REP={ent:"Sylvebarbe",troll:{yt:"TeSzBaedb2Y",pos:"33% 30%"},dun:"Aragorn II",elf:"Galadriel",man:"Théoden",orc:{yt:"F2lYEznydXE",pos:"72% 30%"},dwarf:"Gimli",hob:"Frodon"};
export let lineK="hob";
/* Image cadrée dans une forme (cercle ou carte) : illustration ou vignette de film centrée sur le visage. */
/* Les <image> SVG ne se chargent pas paresseusement : tant que la vue est cachée, l'adresse attend dans data-h. */
const shown=()=>!document.querySelector('.view[data-v="peuples"]')?.hidden;
const H_=()=>shown()?"href":"data-h";
const hydrate=()=>document.querySelectorAll('.view[data-v="peuples"] image[data-h]').forEach(i=>{i.setAttribute("href",i.dataset.h);i.removeAttribute("data-h")});
addEventListener("viewchange",e=>{if(e.detail==="peuples")hydrate()});
export function svgPic(p,x,y,w,h,clip,small){
  if(p.yt){const H=h*1.34,W=H*16/9,fx=parseFloat(p.pos||"50")/100,ix=Math.min(x,Math.max(x+w-W,x+w/2-fx*W));
    return `<image ${H_()}="${small?yt(p.yt,"mqdefault"):yt(p.yt)}" x="${ix.toFixed(1)}" y="${y}" width="${W.toFixed(1)}" height="${H.toFixed(1)}" preserveAspectRatio="none" clip-path="url(#${clip})"/>`}
  return `<image ${H_()}="${imgSrc(p,small?400:800)}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMin slice" clip-path="url(#${clip})"/>`;
}
export function drawLine(){
  let x=90,figs="",defs="";const g=470;
  LINE.forEach((p,i)=>{const h=p[2]*100,w=Math.max(50,h*.42),r=REP[p[0]],pic=typeof r==="string"?portraitOf(r):r;
    defs+=`<clipPath id="lc${i}"><rect x="${x}" y="${g-h}" width="${w}" height="${h}" rx="${Math.min(18,w/3)}"/></clipPath>`;
    figs+=`<g class="fig" data-k="${p[0]}"><rect class="fr" x="${x}" y="${g-h}" width="${w}" height="${h}" rx="${Math.min(18,w/3)}"/>${pic?svgPic(pic,x,g-h,w,h,"lc"+i,!pic.yt):""}<rect class="bd" x="${x}" y="${g-h}" width="${w}" height="${h}" rx="${Math.min(18,w/3)}"/><text x="${x+w/2}" y="494" text-anchor="middle">${esc(p[1])}</text></g>`;x+=w+(i<2?30:34)});
  let ticks="";for(let m=0;m<=4;m++)ticks+=`<path d="M34 ${g-m*100}h14" stroke="#140907" stroke-width="2"/><text x="56" y="${g-m*100+7}">${m} m</text>`;
  $("#line").innerHTML=`<svg viewBox="0 0 1050 500" preserveAspectRatio="xMidYMid meet"><defs>${defs}</defs><rect x="0" y="${g}" width="1050" height="40" fill="#140907"/><path d="M40 ${g}V${g-430}" stroke="#140907" stroke-width="2"/>${ticks}<g>${figs}</g></svg>`;
  $("#linechips").innerHTML=LINE.map(p=>`<button class="chip" type="button" data-k="${p[0]}">${esc(p[1])}</button>`).join("");
}
export function lineCard(k){
  lineK=k;const p=LINE.find(x=>x[0]===k),el=$("#linecard");el.classList.remove("fade");void el.offsetWidth;el.classList.add("fade");
  const who=PP.filter(q=>q[1]===p[6]&&(k!=="dun"||DUN.has(q[0]))&&(k!=="man"||!DUN.has(q[0]))).slice(0,12);
  el.innerHTML=`<div class="k">Environ ${String(p[2]).replace(".",",")} m · ${esc(p[3])}</div><h3>${esc(p[1])}</h3><p>${esc(p[5])}</p><p class="small">Langues : ${esc(p[4])}</p>${who.length&&p[6]!=="autre"?`<div class="btnrow">${who.map(q=>`<button class="chip" type="button" data-pp="${esc(q[0])}">${esc(q[0])}</button>`).join("")}</div>`:""}`;
  $$("#line .fig").forEach(f=>f.classList.toggle("on",f.dataset.k===k));$$("#linechips .chip").forEach(c=>c.setAttribute("aria-pressed",c.dataset.k===k));
}
export const shortN=n=>n.replace(" / Morgoth","").replace(/ (Tar-Minyatur|Écu-de-Chêne|Turambar|Felagund|Tinúviel|Undómiel|Elentári|Súlimo|le Brun|l'Archer|le Sans-Mort|II|Ilúvatar)$/,"");
export const nbrs=n=>RELS.filter(r=>r[0]===n||r[1]===n).map(r=>r[0]===n?[r[1],r[2]]:[r[0],r[3]]);
export let egoN="Frodon",pGroup="hobbit";
export function egoGo(n){egoN=n;const p=PP.find(q=>q[0]===n);if(p)pGroup=p[1];picker();egoDraw(true);egoCard();if(!document.querySelector('.view[data-v="peuples"]').hidden)$("#netbox").scrollIntoView({behavior:reduced?"auto":"smooth",block:"center"})}
export function picker(){
  $("#pgroups").innerHTML=Object.keys(PPK).map(k=>`<button class="chip" type="button" data-g="${k}" aria-pressed="${k===pGroup}">${PPK[k]}</button>`).join("");
  $("#picker").innerHTML=PP.filter(p=>p[1]===pGroup).map(p=>`<button type="button" data-pp="${esc(p[0])}" aria-pressed="${p[0]===egoN}">${esc(p[0])}</button>`).join("");
}
export function egoDraw(anim){
  const svg=$("#net"),W=svg.clientWidth||800,H=svg.clientHeight||560;svg.setAttribute("viewBox",`0 0 ${W} ${H}`);
  const cx=W/2,cy=H/2-8,nb=nbrs(egoN).slice(0,10),sm=W<560,rn=sm?22:28,rc=sm?40:54,Rx=W*.5-(sm?48:100),Ry=H*.5-58;
  const pos=nb.map((x,i)=>{const a=-Math.PI/2+i*2*Math.PI/Math.max(nb.length,1);return [cx+Math.cos(a)*Rx,cy+Math.sin(a)*Ry]});
  const node=(n,r,rel,c)=>{const p=portraitOf(n);return `<g class="nd${c?" c":""}" data-pp="${esc(n)}" style="transform:translate(${cx}px,${cy}px)"><circle r="${r}"/>${p?svgPic(p,-r,-r,2*r,2*r,"c"+r,!c):`<text class="ini" y="${r*.3}" text-anchor="middle" style="font-size:${r*.8}px">${esc(initials(n))}</text>`}<circle class="o" r="${r}"/><text y="${r+17}" text-anchor="middle"${c?' style="font-size:17px;font-weight:600"':""}>${esc(shortN(n))}</text>${rel?`<text class="r" y="${r+32}" text-anchor="middle">${esc(rel)}</text>`:""}</g>`};
  svg.innerHTML=`<defs><clipPath id="c${rn}"><circle r="${rn}"/></clipPath><clipPath id="c${rc}"><circle r="${rc}"/></clipPath></defs>`+pos.map(p=>`<line class="edge" x1="${cx}" y1="${cy}" x2="${p[0].toFixed(0)}" y2="${p[1].toFixed(0)}" style="opacity:0"/>`).join("")+nb.map(x=>node(x[0],rn,x[1])).join("")+node(egoN,rc,"",1);
  const go=()=>{$$("#net .edge").forEach(e=>e.style.opacity=".55");$$("#net .nd:not(.c)").forEach((g,i)=>g.style.transform=`translate(${pos[i][0].toFixed(0)}px,${pos[i][1].toFixed(0)}px)`)};
  if(anim&&!reduced)requestAnimationFrame(()=>requestAnimationFrame(go));else{$$("#net .nd").forEach(g=>g.style.transition="none");go()}
}
export function egoCard(){
  const p=PP.find(q=>q[0]===egoN)||[egoN,"autre","",""],el=$("#pcard");el.classList.remove("fade");void el.offsetWidth;el.classList.add("fade");
  const all=nbrs(egoN);
  el.innerHTML=`${portrait(p[0],{sizes:"380px"})}<div class="k">${esc(PPK[p[1]]||"")}</div><h3>${esc(p[0])}</h3>${p[2]?`<p class="small">${esc(p[2])}</p>`:""}<p>${esc(p[3])}</p><p><a class="linkp" href="${ficheHash(p[0])}">Ouvrir sa fiche illustrée →</a></p>${all.length?`<div class="k">Ses liens (${all.length})</div><ul class="rels">${all.map(x=>`<li><button class="linkp" type="button" data-pp="${esc(x[0])}">${esc(x[0])}</button> <span class="small">${esc(x[1])}</span></li>`).join("")}</ul>`:""}`;
}
export function initPeuples(){
  drawLine();lineCard("hob");
  $("#line").addEventListener("click",e=>{const f=e.target.closest(".fig");if(f)lineCard(f.dataset.k)});
  $("#linechips").addEventListener("click",e=>{const b=e.target.closest(".chip");if(b)lineCard(b.dataset.k)});
  $("#linecard").addEventListener("click",e=>{const b=e.target.closest("[data-pp]");if(b)egoGo(b.dataset.pp)});
  $("#pgroups").addEventListener("click",e=>{const b=e.target.closest("[data-g]");if(b){pGroup=b.dataset.g;picker()}});
  ["#picker","#net","#pcard"].forEach(s=>$(s).addEventListener("click",e=>{const b=e.target.closest("[data-pp]");if(b&&b.dataset.pp!==egoN)egoGo(b.dataset.pp)}));
  picker();egoCard();
  new ResizeObserver(()=>egoDraw(false)).observe($("#netbox"));
}
onShow("peuples",()=>egoDraw(true));
