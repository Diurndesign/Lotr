/* Vue « Les films » et tout ce qui touche au cinéma :
   - recherche de répliques : on tape un mot, la scène apparaît en grand ;
   - les films (bandes-annonces) et toutes les scènes dans l'ordre du récit, pour se situer ;
   - le lecteur d'extraits (YouTube sans cookies) avec lieu, date, personnages et frise de la saga ;
   - les « mots-scènes » : dans les textes du site, un mot repéré (Balrog, Edoras…) ou un mot que l'on
     surligne fait apparaître l'extrait correspondant ;
   - les bannières de scène en tête de chapitre et le carton de titre entre deux chapitres. */
import {$,$$,esc,nrm,slug,hashArg,curView,navigate,onShow,addSearch,goto,reduced} from "../core.js";
import {FILMS,FILM,SCN,yt} from "../data/films.js";
import {ST} from "../data/stations.js";
import {ficheHash} from "../ui.js";

const BY=new Map(SCN.map((s,i)=>[s.id,{...s,i}]));
const STN=Object.fromEntries(ST.map(s=>[s.id,s.n]));
const ORDER=["h1","h2","h3","ca","dt","rr"];
const fdate=d=>/^\d+$/.test(d)?`T.A. ${d}`:d.replace("S.A.","S.A.");
export const scenesOf=name=>SCN.filter(s=>s.pp.includes(name));
export const scenesAt=st=>SCN.filter(s=>s.st===st);
const trailer=f=>({id:"ba-"+f.id,f:f.id,v:f.tr,n:"Bande-annonce",t:f.s,ba:true});

/* ---------- Index des répliques ---------- */
const IDX=SCN.map(s=>{const f=FILM[s.f];return {s,quote:nrm((s.q||"")+" "+(s.fr||"")),name:nrm(s.n),rest:nrm(s.t+" "+s.pp.join(" ")+" "+f.n+" "+f.vo+" "+(STN[s.st]||""))}});
function find(q){
  q=nrm(q.trim());if(q.length<2)return [];
  return IDX.map(r=>({s:r.s,sc:r.quote.includes(q)?3:r.name.includes(q)?2:r.rest.includes(q)?1:0})).filter(r=>r.sc).sort((a,b)=>b.sc-a.sc||a.s.i-b.s.i).map(r=>r.s);
}
/* surligne q dans s sans tenir compte des accents ni de la casse */
export function hl(s,q){
  q=nrm(q||"").trim();if(!q)return esc(s);
  let n="";const map=[];for(let i=0;i<s.length;i++)for(const ch of nrm(s[i])){n+=ch;map.push(i)}
  let out="",last=0,k=n.indexOf(q);
  while(k>=0){const a=map[k],b=map[k+q.length-1]+1;out+=esc(s.slice(last,a))+"<mark>"+esc(s.slice(a,b))+"</mark>";last=b;k=n.indexOf(q,k+q.length)}
  return out+esc(s.slice(last));
}

/* ---------- Petites vignettes réutilisées ailleurs (fiche, carte) ---------- */
export function sceneThumbs(list,max=8){
  return `<div class="sthumbs">${list.slice(0,max).map(s=>`<button type="button" class="sth" data-sc="${s.id}"><span class="im" style="background-image:url(${yt(s.v,"mqdefault")})"><i class="pl"></i></span><b>${esc(s.n)}</b><small>${esc(FILM[s.f].n.replace(/^Le Hobbit : /,"Hobbit : "))}</small></button>`).join("")}</div>`;
}

/* ---------- Lecteur ---------- */
let curS=null,opener=null;
const dlg=()=>$("#player");
function track(s){
  let html="";
  ORDER.forEach(fid=>{const L=SCN.filter(x=>x.f===fid);
    html+=`<span class="tf" title="${esc(FILM[fid].n)}"><em>${fid==="h1"||fid==="h2"||fid==="h3"?"H"+fid[1]:fid.toUpperCase()}</em>${L.map(x=>`<button type="button" class="td${s&&x.id===s.id?" on":""}" data-sc="${x.id}" aria-label="${esc(x.n)}"></button>`).join("")}</span>`});
  return `<div class="track" aria-label="La saga dans l'ordre du récit">${html}</div>`;
}
function playerHTML(s){
  const f=FILM[s.f],i=s.ba?-1:BY.get(s.id).i,prev=i>0?SCN[i-1]:null,next=i>=0&&i<SCN.length-1?SCN[i+1]:null;
  const src=`https://www.youtube-nocookie.com/embed/${s.v}?autoplay=1&rel=0&playsinline=1&modestbranding=1&hl=fr&cc_lang_pref=fr`;
  return `<div class="pl-in">
  <button class="x" type="button" aria-label="Fermer l'extrait">×</button>
  <div class="pl-v"><iframe src="${src}" title="${esc(f.n)} : ${esc(s.n)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>
  <div class="pl-i">
    <p class="k">${esc(f.n)} · ${f.y}${f.kind?" · "+esc(f.kind):""}</p>
    <h3 id="plt">${esc(s.n)}</h3>
    ${s.q?`<blockquote><p class="vo">« ${esc(s.q)} »</p><p class="fr">${esc(s.fr)}</p></blockquote>`:""}
    <p class="t">${esc(s.t)}</p>
    ${s.ba?`<p class="small">${esc(f.vo)}${f.min?` · ${f.min} min`:""}${f.by?` · ${esc(f.by)}`:""}${f.aw?` · ${esc(f.aw)}`:""}</p>`:
    `<div class="sit"><button type="button" class="chip" data-st="${s.st}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 15s5-4.6 5-8.5A5 5 0 0 0 3 6.5C3 10.4 8 15 8 15z"/><circle cx="8" cy="6.5" r="1.8"/></svg>${esc(STN[s.st]||"")}</button><span class="chip">${esc(fdate(s.d))}</span><span class="chip">Scène ${i+1} sur ${SCN.length}</span></div>
    <p class="who">${s.pp.map(n=>`<a href="${ficheHash(n)}">${esc(n)}</a>`).join("")}</p>
    ${track(s)}
    <div class="pn">${prev?`<button type="button" class="btn sm" data-sc="${prev.id}">← ${esc(prev.n)}</button>`:"<span></span>"}${next?`<button type="button" class="btn sm" data-sc="${next.id}">${esc(next.n)} →</button>`:""}</div>`}
  </div></div>`;
}
export function playScene(id,{fromHash=false}={}){
  const s=typeof id==="string"?(BY.get(id)||(id.startsWith("ba-")&&FILM[id.slice(3)]?trailer(FILM[id.slice(3)]):null)):id;if(!s)return;
  hidePeek();
  const d=dlg(),was=d.open;curS=s;
  if(!was)opener=document.activeElement;
  d.innerHTML=playerHTML(s);
  if(!was){d.classList.remove("closing");d.showModal()}
  d.querySelector(".x").focus({preventScroll:true});
  if(curView()==="films"&&!fromHash&&!s.ba&&hashArg()!==s.id)history.replaceState(null,"","#films/"+s.id);
}
export function closePlayer(){
  const d=dlg();if(!d.open)return;
  const done=()=>{d.close();d.classList.remove("closing");d.innerHTML="";curS=null;opener?.focus?.({preventScroll:true})};
  if(reduced)done();else{d.classList.add("closing");setTimeout(done,260)}
  if(curView()==="films"&&hashArg())history.replaceState(null,"","#films");
}

/* ---------- Aperçu flottant (survol d'un mot-scène, mot surligné) ---------- */
let peekT=0;
function showPeek(s,rect,sel){
  const p=$("#peek"),f=FILM[s.f];clearTimeout(peekT);
  p.innerHTML=`<span class="im" style="background-image:url(${yt(s.v,"mqdefault")})"></span><div><p class="k">${esc(f.n)} · ${f.y}</p><b>${esc(s.n)}</b>${s.q?`<q>${esc(s.fr)}</q>`:""}<button type="button" class="btn sm pri" data-sc="${s.id}">▶ Voir l'extrait</button></div>`;
  p.hidden=false;p.classList.toggle("sel",!!sel);
  const w=Math.min(340,innerWidth-16),x=Math.max(8,Math.min(rect.left+rect.width/2-w/2,innerWidth-w-8));
  const below=rect.bottom+12+p.offsetHeight<innerHeight;
  p.style.width=w+"px";p.style.left=x+"px";p.style.top=(below?rect.bottom+10:rect.top-p.offsetHeight-10)+"px";
  p.classList.remove("in");void p.offsetWidth;p.classList.add("in");
}
export function hidePeek(delay=0){clearTimeout(peekT);peekT=setTimeout(()=>{const p=$("#peek");if(p)p.hidden=true},delay)}

/* ---------- Mots-scènes ---------- */
const KW=[["Balrog","balrog"],["Khazad-dûm","balrog"],["pont de Khazad-dûm","balrog"],["Smaug","feu-et-mort"],["Arkenstone","choisir-sa-mort"],["Erebor","montagne-solitaire"],["Montagne Solitaire","montagne-solitaire"],["Lacville","chute-de-smaug"],["Esgaroth","chute-de-smaug"],
["Arachné","arachne"],["Cirith Ungol","arachne"],["Montagne du Destin","montagne-du-destin"],["Orodruin","destruction"],["Crevasse du Destin","destruction"],["Gouffre de Helm","gouffre"],["Fort-le-Cor","gouffre"],
["Isengard","ents"],["Orthanc","orthanc"],["Ents","ents"],["Fangorn","gandalf-blanc"],["Edoras","theoden"],["Meduseld","theoden"],["Minas Tirith","feux"],["feux d'alarme","feux"],["Pelennor","charge"],["Rohirrim","charge"],
["Roi-Sorcier","je-ne-suis-pas-un-homme"],["Montagne-Venteuse","montagne-venteuse"],["Amon Sûl","montagne-venteuse"],["Nazgûl","montagne-venteuse"],["Spectres de l'Anneau","montagne-venteuse"],["Bruinen","gue"],["Conseil d'Elrond","conseil"],
["Lothlórien","miroir"],["Lórien","miroir"],["Amon Hen","boromir"],["palantír","palantir"],["palantíri","palantir"],["Chemins des Morts","morts"],["Armée des Morts","morts"],["Dimholt","morts"],["oliphant","oliphant"],["oliphants","oliphant"],["mûmak","oliphant"],["mûmakil","oliphant"],
["Gollum","smeagol"],["Sméagol","smeagol"],["Cul-de-Sac","anniversaire"],["Azanulbizar","azanulbizar"],["tonneaux","tonneaux"],["Forêt Noire","elfes-sylvains"],["Dernière Alliance","prologue"],["Anneau unique","prologue"],["Grands Aigles","aigles"],["Gwaihir","aigles"],["Trolls de pierre","trolls"]];
const KWN=new Map(KW.map(([w,id])=>[nrm(w),id]));
const RX=new RegExp(`(?<![\\p{L}\\p{N}'’-])(${KW.map(k=>k[0]).sort((a,b)=>b.length-a.length).map(w=>w.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|")})(?![\\p{L}\\p{N}-])`,"giu");
const SKIP="a,button,h1,h2,h3,h4,h5,input,textarea,select,label,svg,nav,.mot,.chip,.pc,.mq,.cine,.sth,.no-mot,kbd,code,#peek,#player,.quiz,.lab";
let marking=false;
export function markWords(root){
  if(!root||marking)return;marking=true;
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.nodeValue.length>3&&!n.parentElement.closest(SKIP)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT});
  const nodes=[];while(w.nextNode())nodes.push(w.currentNode);
  const seen=new WeakMap();
  for(const t of nodes){
    const blk=t.parentElement.closest("p,li,dd,td,blockquote,figcaption,div")||root;const used=seen.get(blk)||new Set();seen.set(blk,used);
    RX.lastIndex=0;const v=t.nodeValue;let m,last=0,frag=null;
    while((m=RX.exec(v))){
      const id=KWN.get(nrm(m[1]));if(!id||used.has(id))continue;used.add(id);
      frag??=document.createDocumentFragment();frag.append(v.slice(last,m.index));
      const b=document.createElement("button");b.type="button";b.className="mot";b.dataset.sc=id;b.textContent=m[1];b.title="Voir la scène du film";frag.append(b);last=m.index+m[1].length;
    }
    if(frag){frag.append(v.slice(last));t.replaceWith(frag)}
  }
  marking=false;
}
const markVisible=()=>{const v=curView();if(["films","quiz","credits","accueil"].includes(v))return;markWords($(`.view[data-v="${v}"]`))};

/* un mot ou une expression surlignés : on cherche la scène la plus proche */
function sceneFor(text){
  const q=nrm(text.trim());if(q.length<3||q.length>80)return null;
  if(KWN.has(q))return BY.get(KWN.get(q));
  for(const [w,id] of KWN)if(q.includes(w)||(w.length>4&&w.includes(q)))return BY.get(id);
  const byName=SCN.filter(s=>s.pp.some(n=>nrm(n)===q||nrm(n).split(" ")[0]===q));
  if(byName.length)return byName.find(s=>s.q)||byName[0];
  return find(q)[0]||null;
}

/* ---------- Bannières de scène et carton de titre ---------- */
const BANNER={creation:"prologue",dieux:"gandalf-blanc",personnages:"communaute",peuples:"conseil",objets:"garde-le-secret",histoire:"feux",lignees:"roi",langues:"miroir",scenes:"balrog",tolkien:"monts-brumeux",quiz:"enigmes"};
function banner(v){
  const sec=$(`.view[data-v="${v}"]`),s=BY.get(BANNER[v]);if(!sec||!s||sec.querySelector(".cine"))return;
  const f=FILM[s.f];
  sec.insertAdjacentHTML("afterbegin",`<figure class="cine"><img src="${yt(s.v)}" alt="" loading="lazy" decoding="async" onerror="this.src='${yt(s.v,"hqdefault")}'"><i class="lb t"></i><i class="lb b"></i>
    <figcaption><p class="k">Au cinéma · ${esc(f.n)} (${f.y})</p><p class="n">${esc(s.n)}</p>${s.q?`<p class="q">« ${esc(s.q)} »</p>`:""}
    <div class="btnrow"><button type="button" class="btn pri sm" data-sc="${s.id}">▶ Voir la scène</button><button type="button" class="btn sm" data-st="${s.st}">${esc(STN[s.st])} · ${esc(fdate(s.d))}</button></div></figcaption></figure>`);
}
const CARD={monde:["Le monde","D'Aman au Mordor"],creation:["La création","La Musique des Ainur"],dieux:["Les dieux","Valar et Maiar"],personnages:["Personnages","Ceux qui ont fait l'histoire"],peuples:["Qui est qui","Peuples et liens"],objets:["Les objets","Anneaux, épées, joyaux"],films:["Les films","La Terre du Milieu à l'écran"],histoire:["Chronologie","Sept mille ans"],lignees:["Lignées","Maisons et dynasties"],langues:["Langues","Quenya et sindarin"],scenes:["Scènes du livre","Les grands dialogues"],tolkien:["Tolkien","1892-1973"],quiz:["Quiz","Énigmes dans le noir"],credits:["Crédits","Licences et sources"],accueil:["Le Livre Rouge","de la Terre du Milieu"]};
function titleCard(v){
  if(reduced)return;const c=$("#cinecard"),t=CARD[v];if(!c||!t)return;
  c.querySelector(".cc-k").textContent=t[1];c.querySelector(".cc-t").textContent=t[0];
  c.classList.remove("play");void c.offsetWidth;c.classList.add("play");
}

/* ---------- La vue ---------- */
let slide=0,slideT=0,bgOn=0;
let pendingBg=null;
addEventListener("viewchange",e=>{if(e.detail==="films"&&pendingBg){const s=pendingBg;pendingBg=null;setBg(s)}});
function setBg(s){
  const bg=$("#fhbg");if(!bg)return;
  if($('.view[data-v="films"]')?.hidden){pendingBg=s;return}
  let layers=bg.querySelectorAll("img");
  if(layers.length<2){bg.innerHTML=`<img alt=""><img alt="">`;layers=bg.querySelectorAll("img")}
  const nx=layers[1-bgOn];if(nx.dataset.v===s.v&&nx.classList.contains("on"))return;
  nx.onload=()=>{layers[bgOn].classList.remove("on");nx.classList.add("on");bgOn=1-bgOn};
  nx.onerror=()=>{if(!nx.src.includes("hqdefault"))nx.src=yt(s.v,"hqdefault")};
  nx.dataset.v=s.v;nx.src=yt(s.v);
}
function now(s,q){
  const f=FILM[s.f];setBg(s);
  $("#fhnow").innerHTML=`<p class="k">${esc(f.n)} · ${f.y} · ${esc(STN[s.st]||"")}</p>${s.q?`<p class="q">« ${hl(s.q,q)} »</p><p class="fr">${hl(s.fr,q)}</p>`:`<p class="q">${hl(s.n,q)}</p>`}<button type="button" class="btn pri" data-sc="${s.id}">▶ Voir l'extrait</button>`;
  const n=$("#fhnow");n.classList.remove("in");void n.offsetWidth;n.classList.add("in");
}
const QUOTED=SCN.filter(s=>s.q);
function slides(on){
  clearInterval(slideT);if(!on||reduced)return;
  slideT=setInterval(()=>{if(document.hidden||curView()!=="films"||$("#qq").value.trim())return;slide=(slide+1)%QUOTED.length;now(QUOTED[slide])},6500);
}
function results(){
  const q=$("#qq").value,hits=q.trim().length>1?find(q):QUOTED;
  if(q.trim().length>1&&hits.length)now(hits[0],q);
  $("#qres").innerHTML=`<p class="qcount">${q.trim().length>1?(hits.length?`${hits.length} scène${hits.length>1?"s":""} pour « ${esc(q.trim())} »`:`Aucune scène pour « ${esc(q.trim())} ». Essayez un nom, un lieu ou un mot anglais de la réplique.`):"Les répliques célèbres"}</p>
  <ul class="qlist">${hits.map(s=>{const f=FILM[s.f];return `<li><button type="button" class="qi" data-sc="${s.id}"><span class="im" style="background-image:url(${yt(s.v,"mqdefault")})"><i class="pl"></i></span><span class="tx"><span class="k">${esc(f.n)} · ${f.y}</span><b>${hl(s.n,q)}</b>${s.q?`<q>${hl(s.q,q)}</q><span class="fr">${hl(s.fr,q)}</span>`:`<span class="fr">${hl(s.t,q)}</span>`}</span></button></li>`}).join("")}</ul>`;
}
let stFilter="";
function saga(){
  const used=[...new Set(SCN.map(s=>s.st))];
  $("#sfil").innerHTML=[["","Tous les lieux"],...used.map(id=>[id,STN[id]])].map(([id,n])=>`<button class="chip" type="button" data-sf="${id}" aria-pressed="${id===stFilter}">${esc(n)}</button>`).join("");
  let k=0;
  $("#saga").innerHTML=ORDER.map(fid=>{const f=FILM[fid],L=SCN.filter(s=>s.f===fid);
    const cards=L.map(s=>{k++;const on=!stFilter||s.st===stFilter;return `<li${on?"":" hidden"}><button type="button" class="scn" data-sc="${s.id}"><span class="im"><img src="${yt(s.v,"mqdefault")}" alt="" loading="lazy" decoding="async"><i class="pl"></i><span class="no">${String(SCN.indexOf(s)+1).padStart(2,"0")}</span></span><b>${esc(s.n)}</b><span class="meta">${esc(STN[s.st])} · ${esc(fdate(s.d))}</span></button></li>`}).join("");
    const any=L.some(s=>!stFilter||s.st===stFilter);
    return `<div class="srow"${any?"":" hidden"}><div class="sh"><span class="yr">${f.y}</span><h3>${esc(f.n)}</h3><button type="button" class="btn sm" data-sc="ba-${fid}">▶ Bande-annonce</button></div><ul class="scroller">${cards}</ul></div>`}).join("");
}
function reel(){
  $("#reel").innerHTML=FILMS.map((f,i)=>`<li><button type="button" class="poster" data-sc="ba-${f.id}"><img src="${yt(f.tr)}" alt="" loading="lazy" decoding="async" onerror="this.src='${yt(f.tr,"hqdefault")}'"><span class="ov"><span class="k">${f.kind?esc(f.kind)+" · ":""}${f.y}${f.min?` · ${f.min} min`:""}</span><b>${esc(f.n)}</b><span class="s">${esc(f.s)}</span><span class="by">${esc(f.by)}${f.aw?` · ${esc(f.aw)}`:""}</span><span class="play">▶ Bande-annonce</span></span></button></li>`).join("");
}

export function initFilmsView(){
  reel();saga();results();now(QUOTED[0]);
  const sug=["précieux","passer","roi","feu","Mordor","promesse","mort","porter","Gandalf","Smaug"];
  $("#qsug").innerHTML=sug.map(w=>`<button type="button" class="chip" data-q="${w}">${w}</button>`).join("");
  $("#qsug").addEventListener("click",e=>{const b=e.target.closest("[data-q]");if(!b)return;$("#qq").value=b.dataset.q;results();$("#qq").focus()});
  let qt=0;$("#qq").addEventListener("input",()=>{clearTimeout(qt);qt=setTimeout(results,90)});
  $("#qq").addEventListener("keydown",e=>{if(e.key==="Enter"){const s=find($("#qq").value)[0];if(s){e.preventDefault();playScene(s.id)}}});
  $("#sfil").addEventListener("click",e=>{const b=e.target.closest("[data-sf]");if(!b)return;stFilter=b.dataset.sf;saga()});
}
export function initFilms(){

  /* tout élément data-sc lance sa scène ; data-st montre le lieu sur la carte */
  document.addEventListener("click",e=>{
    const b=e.target.closest("[data-sc]");
    if(b&&!e.defaultPrevented){e.preventDefault();const id=b.dataset.sc;
      if(curView()==="films"&&!b.closest("#player")&&BY.has(id))navigate("#films/"+id,{scroll:false});else playScene(id);return}
    const st=e.target.closest("[data-st]");
    if(st&&(st.closest("#player")||st.closest(".cine"))){e.preventDefault();closePlayer();import("./monde.js").then(m=>goto("monde",()=>m.focusSt(st.dataset.st)))}
  });
  const d=dlg();
  d.addEventListener("click",e=>{if(e.target===d||e.target.closest(".x"))closePlayer();else if(e.target.closest("a[href^='#']"))closePlayer()});
  d.addEventListener("cancel",e=>{e.preventDefault();closePlayer()});
  addEventListener("viewchange",()=>{if(d.open&&!(curView()==="films"&&hashArg()))closePlayer()});

  /* aperçu au survol des mots-scènes */
  document.addEventListener("pointerover",e=>{const m=e.target.closest(".mot");if(m&&e.pointerType==="mouse")showPeek(BY.get(m.dataset.sc),m.getBoundingClientRect())});
  document.addEventListener("pointerout",e=>{if(e.target.closest(".mot,#peek")&&!e.relatedTarget?.closest?.("#peek,.mot"))hidePeek(220)});
  $("#peek").addEventListener("pointerenter",()=>clearTimeout(peekT));
  /* mot surligné à la souris ou au doigt */
  const onSel=()=>setTimeout(()=>{
    const sel=getSelection(),t=sel?.toString()||"";
    if(!t.trim()||sel.rangeCount===0){if(!$("#peek").matches(":hover"))hidePeek(150);return}
    const n=sel.anchorNode?.parentElement;if(!n||n.closest("input,textarea,#peek,#player,.top"))return;
    const s=sceneFor(t);if(s)showPeek(s,sel.getRangeAt(0).getBoundingClientRect(),true);
  },10);
  document.addEventListener("mouseup",onSel);document.addEventListener("touchend",onSel);document.addEventListener("keyup",e=>{if(e.shiftKey)onSel()});
  addEventListener("scroll",()=>{if(!$("#peek").hidden&&!$("#peek").classList.contains("sel"))hidePeek()},{passive:true});

  /* mots-scènes dans le texte des chapitres, des fiches et des panneaux de la carte */
  let mt=0;const later=()=>{clearTimeout(mt);mt=setTimeout(()=>{markVisible();const dd=$("#dlg");if(dd.open)markWords(dd.querySelector(".body")||dd)},250)};
  /* on ne réagit qu'aux blocs ajoutés (pas aux compteurs ni aux animations de texte) */
  const grew=rs=>!marking&&rs.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&!n.closest?.(".mot,.cine,#peek")));
  new MutationObserver(rs=>{if(grew(rs))later()}).observe($("#main"),{childList:true,subtree:true});
  new MutationObserver(rs=>{if(grew(rs))later()}).observe($("#dlg"),{childList:true,subtree:true});
  addEventListener("viewchange",e=>{hidePeek();banner(e.detail);later();slides(e.detail==="films")});
  addEventListener("beforeview",e=>titleCard(e.detail));

  /* recherche globale : chaque scène et chaque film */
  SCN.forEach(s=>addSearch(s.n,"Scène",(s.q||"")+" "+(s.fr||"")+" "+s.t+" "+FILM[s.f].n,()=>playScene(s.id),"yt:"+s.v));
  FILMS.forEach(f=>addSearch(f.n,"Film",f.vo+" "+f.s+" "+f.y,()=>playScene("ba-"+f.id),"yt:"+f.tr));
}
onShow("films",()=>{const a=hashArg();if(a&&BY.has(a)){if(curS?.id!==a)playScene(a,{fromHash:true})}else if(dlg().open&&!curS?.ba)closePlayer()});
