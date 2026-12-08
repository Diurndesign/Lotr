/* Comportements communs à toutes les pages. Léger, sans dépendance. */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
const nrm=s=>String(s).normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* ---------- Images : fondu à l'arrivée ---------- */
const ok=i=>i.classList.add("ok");
$$(".card .im img").forEach(i=>{if(i.complete&&i.naturalWidth)ok(i);else{i.addEventListener("load",()=>ok(i),{once:true});i.addEventListener("error",()=>{i.style.display="none"},{once:true})}});

/* ---------- En-tête : se resserre en île flottante au défilement ---------- */
const root=document.documentElement;let scrolled=null,queued=false;
const onScroll=()=>{queued=false;const s=scrollY>24;if(s!==scrolled){scrolled=s;root.classList.toggle("scrolled",s)}};
addEventListener("scroll",()=>{if(!queued){queued=true;requestAnimationFrame(onScroll)}},{passive:true});onScroll();

/* ---------- Pastille de navigation qui glisse d'un lien à l'autre ---------- */
const nav=$(".nav"),pill=$(".nav .pill");
if(nav&&pill){
  const place=a=>{if(!a){pill.style.opacity=0;return}pill.style.left=a.offsetLeft+"px";pill.style.width=a.offsetWidth+"px";pill.style.opacity=1};
  const home=()=>place($(".nav a[aria-current]"));
  pill.style.transition="none";home();requestAnimationFrame(()=>pill.style.transition="");
  $$(".nav a").forEach(a=>a.addEventListener("pointerenter",()=>place(a)));
  nav.addEventListener("pointerleave",home);
  document.fonts?.ready.then(()=>{pill.style.transition="none";home();requestAnimationFrame(()=>pill.style.transition="")});
}

/* ---------- Menu mobile ---------- */
const sheet=$("#sheet"),mbtn=$("[data-menu]");
const menu=open=>{sheet.classList.toggle("open",open);mbtn?.setAttribute("aria-expanded",open);document.body.style.overflow=open?"hidden":""};
mbtn?.addEventListener("click",()=>menu(true));
$("[data-menu-close]")?.addEventListener("click",()=>menu(false));

/* ---------- Apparitions au défilement ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{rootMargin:"0px 0px -6% 0px",threshold:.06});
$$(".rv").forEach(el=>io.observe(el));

/* ---------- Rails horizontaux ---------- */
$$("[data-rail]").forEach(nv=>{const rail=document.getElementById(nv.dataset.rail);if(!rail)return;
  const step=()=>Math.max(260,rail.clientWidth*.8);
  $("[data-prev]",nv)?.addEventListener("click",()=>rail.scrollBy({left:-step(),behavior:reduced?"auto":"smooth"}));
  $("[data-next]",nv)?.addEventListener("click",()=>rail.scrollBy({left:step(),behavior:reduced?"auto":"smooth"}));
});

/* ---------- Lecteur d'extraits (YouTube sans cookies) ---------- */
const player=$("#player"),frame=$("#pframe");
export function play(v,title="",meta=""){
  frame.innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(v)}?autoplay=1&rel=0&modestbranding=1" title="${esc(title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
  $("#ptitle").textContent=title;$("#pmeta").innerHTML=meta?esc(meta)+` · <a class="link" href="https://www.youtube.com/watch?v=${encodeURIComponent(v)}" target="_blank" rel="noopener">Voir sur YouTube</a>`:"";
  player.classList.add("open");document.body.style.overflow="hidden";$("[data-pclose]").focus();
}
const closePlayer=()=>{player.classList.remove("open");document.body.style.overflow="";setTimeout(()=>{frame.innerHTML=""},350)};
document.addEventListener("click",e=>{
  const p=e.target.closest("[data-play]");
  if(p){e.preventDefault();play(p.dataset.play,p.dataset.title,p.dataset.meta);return}
  if(e.target===player||e.target.closest("[data-pclose]"))closePlayer();
});

/* ---------- Recherche globale (⌘K, Ctrl+K ou /) ---------- */
const sbox=$("#search"),q=$("#q"),res=$("#qres");let IDX=null,sel=0,hits=[];
const load=()=>IDX?Promise.resolve(IDX):fetch("/search.json").then(r=>r.json()).then(d=>IDX=d.map(x=>({...x,n:nrm(x.t+" "+(x.a||"")),b:nrm(x.s||"")})));
const KIND={p:"Personnage",l:"Lieu",f:"Scène",d:"Puissance",o:"Objet",m:"Mot",e:"Événement",g:"Page"};
function draw(){
  const v=nrm(q.value.trim());
  if(!v){hits=IDX.filter(x=>x.top);}
  else{const a=[],b=[];IDX.forEach(x=>{if(x.n.startsWith(v)||x.n.includes(" "+v))a.push(x);else if(x.n.includes(v)||x.b.includes(v))b.push(x)});hits=[...a,...b].slice(0,40)}
  sel=0;
  res.innerHTML=hits.length?hits.map((x,i)=>`<li><a href="${x.h}" role="option" aria-selected="${i===sel}" ${x.v?`data-play="${x.v}" data-title="${esc(x.t)}" data-meta="${esc(x.s||"")}"`:""}><span class="th${x.v?" v":""}" style="${x.i?`background-image:url(${x.i})`:""}"></span><span style="min-width:0"><span class="t">${esc(x.t)}</span><span class="s">${esc(x.s||"")}</span></span><span class="k">${KIND[x.k]||""}</span></a></li>`).join("")
    :`<li class="empty">Rien pour « ${esc(q.value)} ». Essayez un nom, un lieu ou un mot d'une réplique.</li>`;
}
const mark=()=>$$("a",res).forEach((a,i)=>{a.setAttribute("aria-selected",i===sel);if(i===sel)a.scrollIntoView({block:"nearest"})});
function openSearch(){menu(false);sbox.classList.add("open");document.body.style.overflow="hidden";q.value="";q.focus();load().then(draw)}
const closeSearch=()=>{sbox.classList.remove("open");document.body.style.overflow=""};
$$("[data-search]").forEach(b=>b.addEventListener("click",openSearch));
q.addEventListener("input",()=>IDX&&draw());
sbox.addEventListener("click",e=>{if(e.target===sbox)closeSearch();if(e.target.closest("a"))setTimeout(closeSearch,0)});
q.addEventListener("keydown",e=>{
  if(e.key==="ArrowDown"){e.preventDefault();sel=Math.min(hits.length-1,sel+1);mark()}
  else if(e.key==="ArrowUp"){e.preventDefault();sel=Math.max(0,sel-1);mark()}
  else if(e.key==="Enter"){const a=$$("a",res)[sel];if(a){e.preventDefault();a.click()}}
});
addEventListener("keydown",e=>{
  if((e.key==="k"&&(e.metaKey||e.ctrlKey))||(e.key==="/"&&!/input|textarea/i.test(document.activeElement.tagName))){e.preventDefault();openSearch()}
  if(e.key==="Escape"){if(sbox.classList.contains("open"))closeSearch();else if(player.classList.contains("open"))closePlayer();else if(sheet.classList.contains("open"))menu(false)}
});
