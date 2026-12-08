/* Couche de données du site : relie personnages, portraits, liens, lieux, scènes et histoire.
   Tout est calculé une fois, au moment de la construction des pages. */
import {PP,PPK} from "../data/personnages.js";
import {PORTRAITS,FILMP,PAINTED} from "../data/portraits.js";
import {RELS} from "../data/relations.js";
import {SCN,FILMS,FILM,yt} from "../data/films.js";
import {ST,ROUTE} from "../data/stations.js";
import {AGES,EV} from "../data/histoire.js";

export {PPK,FILMS,FILM,yt,AGES,EV,ROUTE};

export const nrm=s=>String(s).normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
export const slug=s=>nrm(s).replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
export const initials=n=>n.replace(/^(Le |La |Les )/,"").split(/[\s/-]+/).filter(Boolean).slice(0,2).map(w=>w[0]).join("");

/* ---------- Images ---------- */
export const portraitOf=name=>PAINTED[name]||PORTRAITS[name]||FILMP[name]||null;
/* Les autres images du personnage (illustration libre, image de film) quand un portrait peint passe devant */
export const altsOf=name=>PAINTED[name]?[PORTRAITS[name],FILMP[name]].filter(Boolean):[];
/* Adresse d'un portrait à une largeur donnée (400 ou 800 ; 200 = vignette) */
export const imgSrc=(p,w)=>p.yt?yt(p.yt,w<=200?"mqdefault":"maxresdefault")
  :p.r?p.r[w<=400?0:1]
  :`/img/portraits/${p.f}-${w<=400?400:800}.webp`;
export const land=(k,w=1536)=>`/img/lieux/${k}-${w}.webp`;
export const landSet=k=>`${land(k,768)} 768w, ${land(k,1536)} 1536w`;
export const credit=p=>!p?null:p.yt?{kind:"film",text:`${p.film}, « ${p.t} »`,by:`extrait officiel © ${p.a}`,href:`https://www.youtube.com/watch?v=${p.yt}`}
  :p.ai===2?{kind:"ai",text:"Portrait original peint par IA (Figma AI) pour ce site",by:"d’après la description des livres, dans le style commun du site"}
  :p.ai?{kind:"ai",text:"Portrait original peint par IA (Figma AI) pour ce site",by:"aucune illustration libre de ce personnage n’existe"}
  :{kind:"libre",text:p.t,by:p.a,href:p.s,lic:p.l,licHref:p.u};

/* ---------- Lieux ---------- */
export const PLACES=ST.map(s=>({...s,slug:s.id,img:s.id,scenes:[]}));
export const PLACE=Object.fromEntries(PLACES.map(p=>[p.id,p]));

/* ---------- Scènes de film ---------- */
export const SCENES=SCN.map(s=>({...s,film:FILM[s.f],place:PLACE[s.st]}));
export const sceneThumb=(s,q="mqdefault")=>yt(s.v,q);
PLACES.forEach(p=>{p.scenes=SCENES.filter(x=>x.st===p.id)});

/* ---------- Personnages ---------- */
/* Fiches : personnages.js (les 66 premières) + les lots de src/data/pp/ (lot-*.js), et le récit complet (lore-existants.js).
   Format d'un lot : PP = [nom, peuple, surnoms, résumé, récit, œuvres (S/H/L), lieu] ; RELS = [A, B, rôle de B pour A, rôle de A pour B]. */
const LOTS=Object.values(import.meta.glob("../data/pp/lot-*.js",{eager:true}));
const LOREX=Object.values(import.meta.glob("../data/pp/lore-existants.js",{eager:true}))[0]?.LORE||{};
const ROWS=[
  ...PP.map(([name,people,aka,bio])=>{const [lore="",works="",place=""]=LOREX[name]||[];return [name,people,aka,bio,lore,works,place]}),
  ...LOTS.flatMap(m=>m.PP||[]),
].filter((r,i,a)=>a.findIndex(x=>x[0]===r[0])===i);
const NAMES=new Set(ROWS.map(r=>r[0]));
export const PEOPLE=Object.entries(PPK).map(([k,label])=>({k,label}));
const rel={},seen=new Set();
[...RELS,...LOTS.flatMap(m=>m.RELS||[])].forEach(([a,b,ba,ab])=>{
  if(!NAMES.has(a)||!NAMES.has(b)||a===b)return;
  const key=[a,b].sort().join("|");if(seen.has(key))return;seen.add(key);
  (rel[a]??=[]).push({name:b,role:ba});(rel[b]??=[]).push({name:a,role:ab})});
export const WORKS={S:"Le Silmarillion",H:"Le Hobbit",L:"Le Seigneur des Anneaux"};
/* Image d'ambiance d'une fiche sans portrait : le paysage de son lieu, sinon celui de son âge */
const fallbackLand=(place,works)=>PLACE[place]?.img||(works.includes("S")&&!works.includes("L")?"premier-age":works.includes("H")&&!works.includes("L")?"nord":"hero");
export const CHARS=ROWS.map(([name,people,aka,bio,lore,works,place])=>({
  name,slug:slug(name),people,peopleLabel:PPK[people],aka:aka||"",bio,
  lore:(lore||"").split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean),
  works:works||"",place:place||"",land:fallbackLand(place,works||""),
  pic:portraitOf(name),alts:altsOf(name),
  rels:(rel[name]||[]),
  scenes:SCENES.filter(s=>s.pp?.includes(name)),
}));
export const BYNAME=Object.fromEntries(CHARS.map(c=>[c.name,c]));
export const charHref=n=>BYNAME[n]?`/personnages/${BYNAME[n].slug}/`:null;
/* Personnages vedettes de l'accueil */
export const FEATURED=["Gandalf","Frodon","Aragorn II","Galadriel","Éowyn","Legolas","Sam","Gollum","Le Balrog de la Moria","Sauron","Thorin Écu-de-Chêne","Lúthien Tinúviel","Fëanor"].map(n=>BYNAME[n]).filter(Boolean);


/* ---------- Histoire ---------- */
export const AGE_ORDER=["M","F","S","T","Q"];
export const AGE_IMG={M:"aman",F:"premier-age",S:"mer",T:"gondor",Q:"havres"};
export const AGE_EV=AGE_ORDER.map(k=>({k,name:AGES[k][0],span:AGES[k][1],img:AGE_IMG[k],events:EV.filter(e=>e[0]===k)}));

/* ---------- Navigation ---------- */
export const NAV=[
  {href:"/personnages/",label:"Personnages"},
  {href:"/lieux/",label:"Lieux"},
  {href:"/histoire/",label:"Histoire"},
  {href:"/films/",label:"Films"},
  {href:"/encyclopedie/",label:"Encyclopédie"},
];
export const ENCYCLO=[
  {href:"/encyclopedie/dieux/",label:"Les dieux",sub:"Valar et Maiar, les puissances du monde",img:"/img/portraits/manwe-sulimo-400.webp"},
  {href:"/encyclopedie/peuples/",label:"Les peuples",sub:"Elfes, Nains, Hommes, Hobbits… à la même échelle",img:"/img/portraits/glorfindel-400.webp"},
  {href:"/encyclopedie/objets/",label:"Les objets",sub:"Anneaux, joyaux et armes, et les mains qui les ont portés",img:"/img/objets/unique-400.webp"},
  {href:"/histoire/lignees/",label:"Les lignées",sub:"Arbres généalogiques des grandes maisons",img:"/img/portraits/elros-400.webp"},
  {href:"/encyclopedie/langues/",label:"Les langues",sub:"Quenya, Sindarin, Khuzdul… et un lexique",img:"/img/lieux/fondcombe-768.webp"},
  {href:"/encyclopedie/scenes/",label:"Les grandes scènes",sub:"Les moments clés, racontés avec leur contexte",img:"/img/lieux/moria-768.webp"},
  {href:"/encyclopedie/tolkien/",label:"J.R.R. Tolkien",sub:"Sa vie, ses livres, ses anecdotes",img:"/img/lieux/livre-768.webp"},
  {href:"/encyclopedie/quiz/",label:"Le quiz",sub:"Êtes-vous un sage du Conseil ?",img:"/img/portraits/p/gandalf-400.webp"},
];
