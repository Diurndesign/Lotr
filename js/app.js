/* Démarrage : initialise chaque vue, la recherche globale et les transitions entre chapitres. */
initMonde();initCreation();initDieux();initObjets();initPeuples();initBiblio();

/* Transition de chapitre : la lanterne baisse puis se rallume (View Transitions si le navigateur les connaît). */
function swap(){if(document.startViewTransition&&!reduced)document.startViewTransition(()=>{show();scrollTo(0,0)});else{show();scrollTo(0,0)}}
addEventListener("hashchange",swap);
addEventListener("popstate",()=>show());

const gs=$("#gs");
gs.addEventListener("input",()=>{const q=nrm(gs.value.trim());if(q.length<2){$("#res").innerHTML="";return}
  const h=SEARCH.map((r,i)=>[r,i]).filter(([r])=>r[2].includes(q)).sort((a,b)=>(nrm(a[0][0]).startsWith(q)?0:1)-(nrm(b[0][0]).startsWith(q)?0:1)).slice(0,40);
  $("#res").innerHTML=`<div class="box">${h.length?h.map(([r,i])=>`<a href="#" data-i="${i}"><span class="k">${esc(r[1])}</span><span>${esc(r[0])}</span></a>`).join(""):`<p class="small" style="padding:6px 16px">Rien trouvé pour « ${esc(gs.value)} ».</p>`}</div>`});
gs.addEventListener("keydown",e=>{if(e.key==="Escape"){gs.value="";$("#res").innerHTML=""}});
$("#res").addEventListener("click",e=>{const a=e.target.closest("a");if(!a)return;e.preventDefault();$("#res").innerHTML="";gs.value="";SEARCH[+a.dataset.i][3]()});
document.addEventListener("click",e=>{if(!e.target.closest("#res,.sr"))$("#res").innerHTML=""});
show();
