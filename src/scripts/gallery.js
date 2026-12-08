/* Galerie des personnages : filtre par peuple et recherche, avec transition fluide. */
const nrm=s=>String(s).normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
export function filterGallery(){
  const cards=[...document.querySelectorAll("#gal .pcard")],chips=[...document.querySelectorAll("[data-f]")],q=document.getElementById("pq");
  const count=document.getElementById("pcount"),none=document.getElementById("pnone");
  let f=new URLSearchParams(location.search).get("peuple")||"";
  const apply=()=>{const v=nrm(q.value.trim());let n=0;
    cards.forEach(c=>{const on=(!f||c.dataset.people===f)&&(!v||nrm(c.dataset.name).includes(v));c.hidden=!on;if(on)n++});
    chips.forEach(c=>c.setAttribute("aria-pressed",c.dataset.f===f));
    count.textContent=n+(n>1?" personnages":" personnage");none.hidden=n>0};
  const run=fn=>document.startViewTransition&&!matchMedia("(prefers-reduced-motion: reduce)").matches?document.startViewTransition(fn):fn();
  chips.forEach(c=>c.addEventListener("click",()=>{f=c.dataset.f;history.replaceState(null,"",f?`?peuple=${f}`:location.pathname);run(apply)}));
  q.addEventListener("input",apply);
  apply();
}
