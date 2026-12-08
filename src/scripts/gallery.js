/* Galerie des personnages : filtres par peuple et par livre, recherche, avec transition fluide. */
const nrm=s=>String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
export function filterGallery(){
  const cards=[...document.querySelectorAll("#gal .pcard")],chips=[...document.querySelectorAll("[data-f]")],wchips=[...document.querySelectorAll("[data-w]")],q=document.getElementById("pq");
  const count=document.getElementById("pcount"),none=document.getElementById("pnone");
  const u=new URLSearchParams(location.search);
  let f=u.get("peuple")||"",w=u.get("livre")||"";
  const url=()=>{const p=new URLSearchParams();if(f)p.set("peuple",f);if(w)p.set("livre",w);const s=p.toString();history.replaceState(null,"",s?`?${s}`:location.pathname)};
  const apply=()=>{const v=nrm(q.value.trim());let n=0;
    cards.forEach(c=>{const on=(!f||c.dataset.people===f)&&(!w||c.dataset.works.includes(w))&&(!v||nrm(c.dataset.name).includes(v));c.hidden=!on;if(on)n++});
    chips.forEach(c=>c.setAttribute("aria-pressed",c.dataset.f===f));
    wchips.forEach(c=>c.setAttribute("aria-pressed",c.dataset.w===w));
    count.textContent=n+(n>1?" personnages":" personnage");none.hidden=n>0};
  const run=fn=>document.startViewTransition&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&cards.length<120?document.startViewTransition(fn):fn();
  chips.forEach(c=>c.addEventListener("click",()=>{f=c.dataset.f;url();run(apply)}));
  wchips.forEach(c=>c.addEventListener("click",()=>{w=c.dataset.w;url();run(apply)}));
  q.addEventListener("input",apply);
  apply();
}
