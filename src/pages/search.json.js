/* Index de la recherche globale, généré à la construction. */
import {CHARS,PLACES,SCENES,imgSrc,land,sceneThumb,ENCYCLO,NAV,AGE_EV,nrm} from "../lib/site.js";
import {GODS} from "../data/dieux.js";
import {OBJ,OB} from "../data/objets.js";
import {LX,LG} from "../data/langues.js";
import {PL} from "../data/lieux.js";
const TOP=new Set(["Gandalf","Frodon","Aragorn II","Galadriel","Sauron","Gollum"]);
export function GET(){
  const out=[];
  CHARS.forEach(c=>out.push({k:"p",t:c.name,a:c.aka,s:c.aka||c.peopleLabel,h:`/personnages/${c.slug}/`,i:c.pic?imgSrc(c.pic,200):"",top:TOP.has(c.name)||undefined}));
  PLACES.forEach(p=>out.push({k:"l",t:p.n,a:p.s,s:p.s,h:`/lieux/${p.slug}/`,i:land(p.img,768),top:["comte","moria","mordor"].includes(p.id)||undefined}));
  PL.forEach(p=>out.push({k:"l",t:p[0],s:`${p[1]} · ${p[3]}`,h:`/encyclopedie/langues/#lieux`}));
  SCENES.forEach(s=>out.push({k:"f",t:s.n,a:[s.q,s.fr].filter(Boolean).join(" "),s:s.fr?`« ${s.fr} »`:`${s.film.n} (${s.film.y})`,h:`https://www.youtube.com/watch?v=${s.v}`,v:s.v,i:sceneThumb(s)}));
  GODS.forEach(g=>out.push({k:"d",t:g[1],a:g[2],s:g[2],h:`/encyclopedie/dieux/#${g[0]}`}));
  OBJ.forEach(o=>out.push({k:"o",t:o[1],s:o[2],h:`/encyclopedie/objets/#${o[0]}`,i:`/img/objets/${o[0]}-400.webp`}));
  OB.filter(o=>!OBJ.some(x=>nrm(x[1])===nrm(o[0]))).forEach(o=>out.push({k:"o",t:o[0],s:o[1],h:`/encyclopedie/objets/#autres`}));
  LX.forEach(w=>out.push({k:"m",t:w[0],a:w[2],s:`${LG[w[1]]?.[0]||""} : ${w[2]}`,h:`/encyclopedie/langues/?q=${encodeURIComponent(w[0])}`}));
  AGE_EV.forEach(a=>a.events.forEach(e=>out.push({k:"e",t:e[2],s:`${a.name} · ${e[1]}`,h:`/histoire/#${a.k}`})));
  [...NAV,...ENCYCLO].forEach(n=>out.push({k:"g",t:n.label,s:n.sub||"",h:n.href}));
  return new Response(JSON.stringify(out),{headers:{"Content-Type":"application/json"}});
}
