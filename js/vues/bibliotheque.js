/* Bibliothèque : chronologie, lignées, langues, scènes, Tolkien, quiz (fonctions reprises de la première version). */
import {$,addSearch,esc,flash,goto,nrm} from "../core.js";
import {AGES,EV,OFF,RN,TOT} from "../data/histoire.js";
import {LG,LX} from "../data/langues.js";
import {PL} from "../data/lieux.js";
import {TR,parseTree} from "../data/lignees.js";
import {PE} from "../data/peuples.js";
import {QZ} from "../data/quiz.js";
import {SC} from "../data/scenes.js";
import {ST} from "../data/stations.js";
import {AN,BIB,LIFE} from "../data/tolkien.js";
import {focusSt} from "./monde.js";
/* ---------- Âges ---------- */
export const abs=e=>OFF[e[0]]+e[4];
export const st=$("#strip");
st.innerHTML=`<button class="seg M" data-a="M" title="Avant le Soleil, hors échelle">✦</button><div class="sun" style="display:flex;flex:1">`+["F","S","T","Q"].map(a=>{const w=(a==="Q"?220:a==="F"?590:a==="S"?3441:3021)/TOT*100;return `<button class="seg ${a}" data-a="${a}" style="width:${w}%" title="${AGES[a][0]}">${a==="Q"?"":RN[a]}</button>`}).join("")+`</div>`;
export const sx=x=>x/TOT*100;
$("#scale").innerHTML=`<span class="z">avant</span>`+[0,1000,2000,3000,4000,5000,6000,7000].map((y,i)=>`<span class="${i%2?"o":""}" style="left:${sx(y)}%">${y}</span>`).join("");
$("#marks").innerHTML=EV.map((e,i)=>e[5]?`<button class="mk" data-i="${i}" style="left:${sx(abs(e))}%" aria-label="${esc(e[1]+" : "+e[2])}"></button>`:"").join("");
export let ageF="all",sel=EV.findIndex(e=>e[2]==="La Guerre de l'Anneau");
export function cap(){const e=EV[sel];$("#cap").innerHTML=`<div class="yr">${esc(AGES[e[0]][0])} · ${esc(e[1])}</div><h3>${esc(e[2])}</h3><p>${esc(e[3])}</p>`;document.querySelectorAll(".mk").forEach(m=>m.classList.toggle("on",+m.dataset.i===sel))}
export function ages(){$("#agechips").innerHTML=`<button class="chip" data-a="all" aria-pressed="${ageF==="all"}">Toute l'histoire</button>`+Object.keys(AGES).map(a=>`<button class="chip" data-a="${a}" aria-pressed="${ageF===a}"><i style="background:var(--${a.toLowerCase()})"></i>${AGES[a][0]} <span class="small">${AGES[a][1]}</span></button>`).join("");
 document.querySelectorAll(".seg").forEach(s=>s.classList.toggle("dim",ageF!=="all"&&s.dataset.a!==ageF));
 $("#tl").innerHTML=EV.map((e,i)=>ageF!=="all"&&e[0]!==ageF?"":`<li id="ev${i}"><span class="when" style="color:var(--${e[0].toLowerCase()})">${esc(e[1])}</span><div><b>${esc(e[2])}</b><p>${esc(e[3])}</p></div></li>`).join("")}
st.addEventListener("click",ev=>{const b=ev.target.closest(".seg");if(!b)return;ageF=ageF===b.dataset.a?"all":b.dataset.a;ages()});
$("#agechips").addEventListener("click",ev=>{const b=ev.target.closest(".chip");if(!b)return;ageF=b.dataset.a;ages()});
$("#marks").addEventListener("click",ev=>{const b=ev.target.closest(".mk");if(!b)return;sel=+b.dataset.i;cap()});
export let svI=Math.floor(Math.random()*AN.length);
export const sv=()=>{const a=AN[svI%AN.length];$("#sv").innerHTML=`<b>${esc(a[0])}.</b> ${esc(a[1])}`};
$("#svb").addEventListener("click",()=>{svI++;sv()});

/* ---------- Généalogies ---------- */
export let tK="Maison de Finwë";
export const node=n=>`<li class="${n[0].startsWith("…")?"gap":""}"><b>${esc(n[0])}</b>${n[1]?` <span>${esc(n[1])}</span>`:""}${n[2]&&n[2].length?`<ul>${n[2].map(node).join("")}</ul>`:""}</li>`;
export function trees(){$("#tchips").innerHTML=Object.keys(TR).map(k=>`<button class="chip" data-k="${esc(k)}" aria-pressed="${tK===k}">${esc(k)}</button>`).join("");$("#tnote").textContent=TR[tK][0];$("#tree").innerHTML=node(parseTree(TR[tK][1]))}
$("#tchips").addEventListener("click",e=>{const b=e.target.closest(".chip");if(b){tK=b.dataset.k;trees()}});

/* ---------- Lexique ---------- */
export let lF="all";
export function lex(){const q=nrm($("#lq").value);let n=0;
 $("#langs").innerHTML=Object.keys(LG).map(k=>`<button class="lang" data-k="${k}" aria-pressed="${lF===k}"><b>${LG[k][0]} <span class="lt ${k}">${LX.filter(x=>x[1]===k).length} mots</span></b><span>${LG[k][1]}</span></button>`).join("");
 $("#lex").innerHTML=LX.map((x,i)=>{if(lF!=="all"&&x[1]!==lF)return"";if(q&&!nrm(x[0]+" "+x[2]+" "+x[3]).includes(q))return"";n++;return `<tr id="lx${i}"><td class="w" data-l="Mot">${esc(x[0])}</td><td data-l="Langue"><span class="lt ${x[1]}">${LG[x[1]][0]}</span></td><td data-l="Sens">${esc(x[2])}</td><td data-l="Remarque" class="small">${esc(x[3])}</td></tr>`}).join("")||`<tr><td colspan="4" class="small">Aucun mot trouvé.</td></tr>`;
 $("#lc").textContent=n+" mots"+(lF!=="all"?" en "+LG[lF][0]:"");}
$("#langs").addEventListener("click",e=>{const b=e.target.closest(".lang");if(b){lF=lF===b.dataset.k?"all":b.dataset.k;lex()}});
$("#lq").addEventListener("input",lex);

/* ---------- Peuples, objets, scènes, Tolkien ---------- */
$("#ycards").innerHTML=PE.map((p,i)=>`<article class="card" id="pe${i}"><h3>${esc(p[0])}</h3><p>${esc(p[1])}</p></article>`).join("");
$("#scl").innerHTML=SC.map((s,i)=>`<article class="sc" id="sc${i}"><div><h3>${esc(s[0])}</h3><div class="src">${esc(s[1])}</div><div class="src">${esc(s[2])}</div></div><div><p>${esc(s[3])}</p><p class="why">${esc(s[4])}</p></div></article>`).join("");
$("#life").innerHTML=LIFE.map(l=>`<li><span class="when">${l[0]}</span><span>${esc(l[1])}</span></li>`).join("");
$("#anec").innerHTML=AN.map((a,i)=>`<article class="card" id="an${i}"><h3>${esc(a[0])}</h3><p>${esc(a[1])}</p></article>`).join("");
$("#bib").innerHTML=BIB.map(b=>`<tr><td data-l="Année">${b[0]}</td><td data-l="Titre français"><i>${esc(b[1])}</i></td><td data-l="Titre original" class="small">${esc(b[2])}</td><td data-l="Note" class="small">${esc(b[3])}</td></tr>`).join("");

/* ---------- Quiz ---------- */
export let qo=[],qi=0,qs=0,qa=false;
export function qstart(){qo=QZ.map((_,i)=>i).sort(()=>Math.random()-.5).slice(0,12);qi=0;qs=0;qrender()}
export function qrender(){const box=$("#quiz");if(qi>=qo.length){const r=qs>=11?"Digne du Conseil Blanc.":qs>=8?"Un vrai Rôdeur.":qs>=5?"Un hobbit qui a beaucoup lu.":"Retournez lire le Livre Rouge !";box.innerHTML=`<div class="qq">${qs} / ${qo.length}</div><p>${r}</p><button class="chip" id="qr" type="button">Recommencer</button>`;return}
 const q=QZ[qo[qi]];qa=false;
 box.innerHTML=`<div class="qhead"><span>Question ${qi+1} sur ${qo.length}</span><span>Score ${qs}</span></div><div class="qbar"><i style="width:${qi/qo.length*100}%"></i></div><div class="qq">${esc(q[0])}</div><div class="qopt">${q[1].map((o,j)=>`<button type="button" data-j="${j}">${esc(o)}</button>`).join("")}</div><p id="qx" class="small"></p>`}
$("#quiz").addEventListener("click",e=>{if(e.target.id==="qr")return qstart();if(e.target.id==="qn"){qi++;return qrender()}
 const b=e.target.closest(".qopt button");if(!b||qa)return;qa=true;const q=QZ[qo[qi]],j=+b.dataset.j;
 document.querySelectorAll(".qopt button").forEach(x=>{if(+x.dataset.j===q[2])x.classList.add("ok");else if(x===b)x.classList.add("no")});
 if(j===q[2])qs++;$("#qx").innerHTML=`${j===q[2]?"Exact.":"Non."} ${esc(q[3])}<br><br><button class="chip" id="qn" type="button">${qi+1<qo.length?"Question suivante":"Voir le score"}</button>`});

export function initBiblio(){
  ages();cap();sv();trees();lex();qstart();
  const jump=(v,id,prep)=>()=>goto(v,()=>{if(prep)prep();flash(document.getElementById(id))});
  EV.forEach((e,i)=>addSearch(e[2],e[1],e[3],jump("histoire","ev"+i,()=>{ageF="all";ages();sel=i;cap()})));
  LX.forEach((x,i)=>addSearch(x[0]+" : "+x[2],LG[x[1]][0],x[3],jump("langues","lx"+i,()=>{lF="all";$("#lq").value="";lex()})));
  SC.forEach((s,i)=>addSearch(s[0],"Scène",s[2]+" "+s[3],jump("scenes","sc"+i)));
  AN.forEach((a,i)=>addSearch(a[0],"Anecdote",a[1],jump("tolkien","an"+i)));
  PL.forEach((p,i)=>{if(!ST.some(s=>nrm(s.n).includes(nrm(p[0]))))addSearch(p[0],"Lieu",p[1]+" "+p[2]+" "+p[3],()=>goto("monde",()=>{const s=ST.find(s=>nrm(s.s+" "+s.n+" "+s.t).includes(nrm(p[0])));if(s)focusSt(s.id)}))});
  Object.keys(TR).forEach(k=>addSearch(k,"Lignée",TR[k][0],()=>goto("lignees",()=>{tK=k;trees()})));
}
