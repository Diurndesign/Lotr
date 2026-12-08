/* Vue « Le monde » : la Terre du Milieu en coupe, d'Ouest en Est.
   Monde de 3600 × 1400 unités, sol à y=1000. Chaque lieu est dessiné par une fonction de la liste SCENES :
   pour agrandir le monde, ajoutez un lieu dans data/stations.js puis une fonction de dessin ici. */
import {$,$$,addSearch,esc,goto,onShow,reduced,rr,seed,star4} from "../core.js";
import {ROUTE,ST} from "../data/stations.js";
import {scenesAt,sceneThumbs} from "./films.js";
import {egoGo} from "./peuples.js";
export const WW=3600,WH=1400,G=1000;
export const P=(d,extra="")=>`<path d="${d}"${extra}/>`;
export function ridge(x0,x1,base,hmin,hmax,step){
  let d=`M${x0} ${base}`,x=x0;const pk=[];
  while(x<x1){x=Math.min(x1,x+step*rr(.5,1));const y=base-rr(hmin,hmax);pk.push([x,y]);d+=`L${x.toFixed(0)} ${y.toFixed(0)}`;x+=step*rr(.3,.7);if(x>=x1)break;d+=`L${x.toFixed(0)} ${(base-rr(hmin*.25,hmin*.7)).toFixed(0)}`}
  return {d:d+`L${x1} ${base}Z`,pk};
}
export function hills(x0,x1,base,hmin,hmax,n){let d=`M${x0} ${base}`;const w=(x1-x0)/n;for(let i=0;i<n;i++){const a=x0+i*w;d+=`Q${(a+w/2).toFixed(0)} ${(base-rr(hmin,hmax)*2).toFixed(0)} ${(a+w).toFixed(0)} ${base}`}return d+"Z"}
export const conifer=(x,b,h)=>{const w=h*.3;return P(`M${x} ${b-h}L${x+w*.7} ${b-h*.55}L${x+w*.35} ${b-h*.55}L${x+w} ${b-h*.12}L${x-w} ${b-h*.12}L${x-w*.35} ${b-h*.55}L${x-w*.7} ${b-h*.55}Z M${x-h*.04} ${b-h*.13}h${h*.08}V${b}h${-h*.08}Z`)};
export const roundtree=(x,b,h)=>`${P(`M${x-h*.05} ${b}L${x-h*.03} ${b-h*.6}L${x+h*.03} ${b-h*.6}L${x+h*.05} ${b}Z`)}<circle cx="${x}" cy="${b-h*.68}" r="${h*.3}"/><circle cx="${x-h*.2}" cy="${b-h*.55}" r="${h*.2}"/><circle cx="${x+h*.22}" cy="${b-h*.58}" r="${h*.22}"/>`;
export function forest(x0,x1,b,hmin,hmax,gap,kind){let s="";for(let x=x0;x<x1;x+=gap*rr(.6,1.3)){const h=rr(hmin,hmax);s+=kind==="pine"?conifer(x,b,h):roundtree(x,b,h)}return s}
export const smoke=(x,y,n,col,dur=7,sx=14,r=5)=>Array.from({length:n},(_,i)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" class="rise" style="animation-delay:${(-i*dur/n).toFixed(2)}s;animation-duration:${dur}s;--sx:${sx}px"/>`).join("");
export const lit=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(w,h)/2}" fill="#ffe7b8"/>`;

export function drawWorld(){
  seed(11);
  const far=[],mid=[],near=[],earth=[],fx=[],ghost=[],hits=[];
  /* ciel, lueur de l'Ouest, étoiles */
  const sky=`<rect x="-400" y="-400" width="4400" height="1400" fill="url(#sky)"/><circle cx="170" cy="520" r="440" fill="url(#glow)" opacity=".55"/>`;
  let stars="";for(let i=0;i<120;i++){const x=rr(0,3600),y=rr(20,470),r=rr(.8,2.3);stars+=`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="#fff2d6"${i%3?"":` class="tw" style="animation-delay:${rr(-3,0).toFixed(1)}s"`}/>`}

  /* ---------- horizon lointain (le Nord) ---------- */
  far.push(P(ridge(700,3600,968,15,95,55).d));
  far.push(forest(1960,2300,958,22,46,9,"pine"));
  far.push(P("M2030 958Q2060 905 2092 958Z"),P("M2056 920h8v-26l-4-9l-4 9z"));
  fx.push(`<circle cx="2060" cy="888" r="18" fill="url(#pale)" class="pulse"/>`);
  far.push(P("M2300 958L2352 800L2378 742L2398 712L2420 748L2446 790L2500 958Z"));
  far.push(P("M2470 958h44v-4h-44zM2474 954v-10h8v10zM2488 954v-14h10v14zM2502 954v-9h7v9z"));
  fx.push(`<g fill="#7a3024"><use href="#dragon" x="-36" y="-18" width="72" height="36"><animateMotion dur="22s" repeatCount="indefinite" path="M2278 700a120 46 0 1 0 240 0a120 46 0 1 0 -240 0"/></use></g>`);
  far.push(`<use href="#king" x="2958" y="898" width="18" height="60"/><use href="#king" x="2982" y="898" width="18" height="60"/>`);
  far.push(P("M3170 958L3176 900L3182 958ZM3230 958L3236 896L3242 958ZM3182 940h48v18h-48z"));
  far.push(P(ridge(3260,3600,965,60,170,40).d));

  /* ---------- plan médian : chaînes de montagnes ---------- */
  mid.push(P(ridge(1650,2070,1000,170,430,46).d),P("M1735 1000L1770 560L1805 1000Z"));
  const wm=ridge(2560,2950,995,90,250,38);mid.push(P(wm.d),P("M2860 1000L2905 640L2960 1000Z"));
  mid.push(P(ridge(3140,3330,1000,140,300,26).d));
  mid.push(forest(2250,2385,1000,70,120,10,"round"));
  mid.push(P(hills(870,990,1000,18,40,2)),P("M912 972V884l5-12l5 12V972Z"),P("M940 984V910l4-10l4 10V984Z"),P("M890 990V930l3-8l3 8V990Z"));
  fx.push(`<circle cx="917" cy="870" r="3" fill="#ffe7b8" class="pulse"/><circle cx="917" cy="870" r="22" fill="url(#glow)" class="pulse"/>`);
  mid.push(P("M2690 1000V930h14V1000Z"),P("M2686 930h22v-6h-22z"),P("M2704 962h46v8h-46z"));
  /* feux d'alarme sur les Montagnes Blanches, allumés l'un après l'autre (d'est en ouest, comme dans le livre) */
  wm.pk.filter(p=>p[0]>2600&&p[0]<2880).sort((a,b)=>b[0]-a[0]).slice(0,7).forEach((p,i)=>{
    fx.push(`<g class="beacon" style="animation-delay:${(i*.7).toFixed(1)}s"><circle cx="${p[0].toFixed(0)}" cy="${(p[1]-6).toFixed(0)}" r="16" fill="url(#fire)"/><use href="#flame" x="${(p[0]-5).toFixed(0)}" y="${(p[1]-17).toFixed(0)}" width="10" height="15" fill="#ffc35c"/></g>`)});

  /* ---------- Aman, retirée du monde : en ombre fantôme ---------- */
  ghost.push(P(ridge(0,330,1000,240,520,36).d),P("M120 1000L165 380L210 1000Z"),P("M296 1000Q318 958 340 1000Z"),P("M315 968v-44h5v44z"),P("M380 1000Q410 968 440 1000Z"),P("M408 976v-26h4v26z"));
  fx.push(`<path d="${star4(165,352,18)}" fill="#fff6dc" class="tw"/><circle cx="165" cy="352" r="50" fill="url(#glow)" class="pulse"/><circle cx="317" cy="920" r="3" fill="#ffe7b8"/><circle cx="410" cy="947" r="2.5" fill="#ffe7b8" class="pulse"/>`);
  fx.push(`<path id="roadpath" d="M862 985C700 880 480 720 230 560" fill="none" stroke="#ffe7b8" stroke-width="2.5" class="flow" opacity=".7"/><g fill="#fff3dc"><use href="#ship" x="-14" y="-10" width="28" height="18"><animateMotion dur="26s" repeatCount="indefinite" path="M862 985C700 880 480 720 230 560"/></use></g>`);

  /* ---------- la mer et Númenor engloutie ---------- */
  earth.push(`<rect x="-400" y="1000" width="730" height="800" fill="url(#earth)"/><rect x="775" y="1000" width="3225" height="800" fill="url(#earth)"/><rect x="330" y="1000" width="445" height="800" fill="url(#deep)"/>`);
  let pts=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?48:112;pts.push(`${(560+Math.cos(a)*r).toFixed(0)},${(1300+Math.sin(a)*r*.32).toFixed(0)}`)}
  earth.push(`<polygon points="${pts.join(" ")}" fill="#140907" opacity=".85"/>`,P("M544 1292L560 1218L576 1292Z"," fill='#140907' opacity='.85'"),P("M520 1290v-16h4v16zM600 1292v-12h4v12zM585 1290v-20h3v20z"," fill='#140907' opacity='.85'"));
  fx.push(`<path d="M520 1000L470 1250L540 1250L560 1000Z M620 1000L600 1260L660 1260L650 1000Z" fill="url(#shaft)" opacity=".35"/>`);
  let wv="M330 1000";for(let x=330;x<790;x+=24)wv+=`q12 -6 24 0`;
  fx.push(`<g clip-path="url(#seaclip)"><path d="${wv}" fill="none" stroke="#ffe7b8" stroke-width="1.6" class="wave"/></g>`);
  fx.push(`<g fill="#140907" class="drift" style="--d:-330px;animation-duration:40s"><use href="#ship" x="720" y="978" width="30" height="20" class="rock"/></g>`);

  /* ---------- les Havres Gris ---------- */
  near.push(P("M770 1000Q790 984 820 986L960 990L960 1000Z"));
  [790,830,868].forEach((x,i)=>near.push(`<use href="#ship" x="${x}" y="968" width="34" height="22" class="rock" style="animation-delay:${-i*1.3}s"/>`));
  fx.push(`<g class="drift" style="--d:140px;animation-duration:12s" fill="none" stroke="#140907" stroke-width="1.5"><path d="M780 900q4-4 8 0q4-4 8 0"/><path d="M800 880q3-3 6 0q3-3 6 0"/></g>`);

  /* ---------- la Comté ---------- */
  near.push(P(hills(960,1290,1000,20,45,7)),P("M1045 1000Q1100 880 1160 1000Z"),roundtree(1172,1000,95),P("M1245 1000V962L1262 948L1279 962V1000Z"));
  near.push(forest(965,1040,1000,8,14,7,"round"),forest(1205,1240,1000,8,12,7,"round"));
  fx.push(`<circle cx="1100" cy="986" r="9" fill="#ffcf7a"/><circle cx="1100" cy="986" r="1.6" fill="#140907"/><circle cx="1080" cy="978" r="4" fill="#ffe7b8"/><circle cx="1120" cy="978" r="4" fill="#ffe7b8"/>`);
  [[985,993],[1020,992],[1196,994],[1262,990],[1007,989]].forEach(([x,y])=>fx.push(`<circle cx="${x}" cy="${y}" r="4.5" fill="#ffcf7a"/>`));
  [[1078,948],[1126,960],[1006,974],[1268,948]].forEach(([x,y],i)=>{near.push(P(`M${x} ${y+8}v-10h4v10z`));fx.push(`<g opacity=".45">${smoke(x+2,y-4,4,"#3a1410",8,12+i*3,2.2)}</g>`)});
  fx.push(`<g class="spin" style="animation-duration:8s"><circle cx="1284" cy="986" r="11" fill="none" stroke="#140907" stroke-width="3"/><path d="M1273 986h22M1284 975v22M1276 978l16 16M1292 978l-16 16" stroke="#140907" stroke-width="2"/></g>`);
  [[1000,26,12],[1060,-30,15],[1140,34,11],[1205,-22,13],[1228,18,9],[1150,-18,10]].forEach(([x,d,t])=>near.push(`<use href="#hob" x="${x}" y="979" width="10" height="22" class="walk" style="--d:${d}px;animation-duration:${t}s"/>`));

  /* ---------- Bree et Montagne-Venteuse ---------- */
  near.push(P("M1305 1000Q1370 920 1440 1000Z"),P("M1360 972V940L1382 922L1404 940V972Z"));
  [[1322,990],[1340,975],[1412,976],[1428,990]].forEach(([x,y])=>near.push(P(`M${x} ${y}v-12l7-7l7 7v12z`)));
  fx.push(lit(1366,946,5,6)+lit(1376,946,5,6)+lit(1388,946,5,6)+lit(1396,946,5,6)+lit(1370,958,5,6)+lit(1392,958,5,6));
  near.push(P("M1440 1000L1472 870L1478 862L1490 862L1496 870L1530 1000Z"),P("M1474 862v-9h4v9zM1486 862v-13h4v13z"));
  fx.push(`<circle cx="1483" cy="858" r="14" fill="url(#fire)" class="pulse"/>`);
  [[1450,972],[1458,958],[1505,950],[1512,962],[1520,976]].forEach(([x,y],i)=>near.push(`<use href="#spectre" x="${x}" y="${y}" width="9" height="22" class="sway" style="animation-delay:${-i}s"/>`));

  /* ---------- Fondcombe ---------- */
  near.push(P("M1530 1000L1532 850L1556 838L1570 1000Z"),P("M1640 1000L1650 830L1690 820L1700 1000Z"),conifer(1544,842,34),conifer(1674,824,40),conifer(1688,824,30));
  near.push(P("M1585 1000V958L1600 944L1615 958V1000Z"),P("M1615 1000V966L1628 956L1641 966V1000Z"));
  fx.push(lit(1590,962,4,8)+lit(1597,962,4,8)+lit(1604,962,4,8)+lit(1621,970,4,7)+lit(1631,970,4,7));
  fx.push(`<path d="M1562 860Q1567 930 1567 1000" stroke="#ffe7b8" stroke-width="3" fill="none" class="flow"/><path d="M1652 850Q1646 930 1646 1000" stroke="#ffe7b8" stroke-width="3" fill="none" class="flow" style="animation-delay:-.5s"/><path d="M1570 998H1640" stroke="#ffe7b8" stroke-width="2" fill="none" class="flow"/>`);
  near.push(`<use href="#elf" x="1574" y="977" width="8" height="22"/><use href="#elf" x="1618" y="978" width="8" height="22" class="sway"/>`);

  /* ---------- la Moria (dessus et dessous) ---------- */
  near.push(P("M1688 1000L1694 930L1730 902L1752 1000Z"),roundtree(1684,1000,26),roundtree(1756,1000,24));
  fx.push(`<path d="M1710 1000V982A9 9 0 0 1 1728 982V1000" fill="none" stroke="#ffe7b8" stroke-width="1.5" class="pulse"/><path d="${star4(1719,976,3)}" fill="#ffe7b8" class="tw"/>`);
  [[1652,0],[1662,-1.2],[1672,-2.4]].forEach(([x,dl])=>fx.push(`<path d="M${x} 1000q-6-16 4-26q8-8 2-18" fill="none" stroke="#140907" stroke-width="3" class="sway" style="animation-delay:${dl}s"/>`));
  earth.push(`<path d="M1700 1300V1060Q1700 1040 1720 1040H1880Q1900 1040 1900 1060V1300Z" fill="#5c1d15"/><path d="M1880 1190H2010V1380H1880Z" fill="#2a0a07"/>`);
  for(let i=0;i<7;i++){const x=1712+i*25;near.push(P(`M${x} 1300L${x+2} 1080Q${x+6} 1048 ${x-9} 1044L${x+19} 1044Q${x+4} 1048 ${x+8} 1080L${x+10} 1300Z`))}
  near.push(P("M1700 1300h200v8h-200z"),P("M1752 1170h30v-12h-30z"),P("M1720 1010h-30v8h30z"));
  fx.push(`<path d="M1755 1010L1744 1160L1792 1160L1772 1010Z" fill="url(#shaft)"/><path d="M1752 1158h30" stroke="#ffe7b8" stroke-width="1.5"/>`);
  fx.push(`<ellipse cx="1945" cy="1362" rx="70" ry="34" fill="url(#fire)" class="pulse"/><circle cx="1912" cy="1204" r="44" fill="url(#fire)" class="pulse" style="animation-duration:1.8s"/>`);
  near.push(`<path d="M1870 1232Q1935 1218 2000 1232" fill="none" stroke="#140907" stroke-width="5"/><use href="#demon" x="1890" y="1176" width="44" height="54"/><path d="M2000 1232h40v-30h20v168h-60z"/>`);
  fx.push(`<circle cx="1990" cy="1222" r="2.4" fill="#fff6dc" class="pulse"/>`);
  for(let i=0;i<7;i++){const x=1720+i*40,y=1330+rr(0,30);fx.push(`<path d="M${x} ${y.toFixed(0)}l6-4l5 5l7-3" fill="none" stroke="#eaf4ff" stroke-width="1.6" class="glint" style="animation-delay:${(-i*.6).toFixed(1)}s"/>`)}

  /* ---------- Lothlórien ---------- */
  [[2035,230],[2075,280],[2115,250],[2160,300],[2205,240],[2245,270]].forEach(([x,h],i)=>{
    near.push(P(`M${x-7} 1000L${x-3} ${1000-h}L${x+3} ${1000-h}L${x+7} 1000Z`),`<ellipse cx="${x}" cy="${1000-h}" rx="${h*.22}" ry="${h*.09}"/><ellipse cx="${x-10}" cy="${1000-h*.78}" rx="${h*.18}" ry="${h*.07}"/><ellipse cx="${x+10}" cy="${1000-h*.6}" rx="${h*.16}" ry="${h*.06}"/>`,P(`M${x-15} ${1000-h*.42}h30v3h-30z`));
    fx.push(`<circle cx="${x-11}" cy="${1000-h*.42-3}" r="2.6" fill="#ffe7b8" class="pulse" style="animation-delay:${-i*.5}s"/><circle cx="${x+11}" cy="${1000-h*.42-3}" r="2.6" fill="#ffe7b8" class="pulse" style="animation-delay:${-i*.7}s"/>`)});
  for(let i=0;i<18;i++){const x=rr(2020,2260),y=rr(720,820);fx.push(`<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="3" ry="1.6" fill="#ffd06a" class="leaf" style="--dx:${rr(-30,30).toFixed(0)}px;--dy:${rr(120,240).toFixed(0)}px;animation-delay:${rr(-9,0).toFixed(1)}s"/>`)}

  /* ---------- Fangorn et Isengard ---------- */
  near.push(`<use href="#ent" x="2282" y="926" width="24" height="74" class="walk" style="--d:28px;animation-duration:24s"/><use href="#ent" x="2330" y="936" width="20" height="64" class="walk" style="--d:-22px;animation-duration:20s"/>`);
  near.push(P("M2385 1000Q2385 984 2430 984Q2475 984 2475 1000h-6Q2470 990 2430 990Q2390 990 2391 1000Z"),P("M2421 1000L2423 800L2417 788L2423 786L2426 768L2430 782L2434 768L2437 786L2443 788L2437 800L2439 1000Z"));
  fx.push(`<ellipse cx="2402" cy="996" rx="7" ry="2.4" fill="#ff7a33" class="pulse"/><ellipse cx="2458" cy="996" rx="7" ry="2.4" fill="#ff7a33" class="pulse" style="animation-delay:-1s"/>`+smoke(2402,986,5,"#1d0a08",9,10,7)+smoke(2458,986,5,"#1d0a08",10,-8,7));

  /* ---------- le Rohan ---------- */
  near.push(P(hills(2480,2800,1000,4,14,6)),P("M2540 1000Q2585 930 2640 1000Z"),P("M2570 958L2572 942L2590 930L2608 942L2610 958Z"),P("M2588 932L2583 920L2590 929ZM2592 932L2597 920L2590 929Z"),P("M2615 942v-26h1.6v26z"));
  let pal="";for(let x=2548;x<2634;x+=5){const y=1000-Math.max(0,62-Math.abs(x-2588)*1.25);pal+=`M${x} ${y.toFixed(0)}l2-7l2 7z`}near.push(P(pal));
  fx.push(`<path d="M2616.6 916l15 4l-15 4z" fill="#140907" class="flag"/>`);
  let riders="";for(let i=0;i<7;i++)riders+=`<use href="#rider" x="${2480+i*15+(i%2)*6}" y="${976-(i%2)*4}" width="26" height="26" class="gallop" style="animation-delay:${-i*.13}s"/>`;
  near.push(`<g class="drift" style="--d:250px;animation-duration:18s">${riders}</g>`);

  /* ---------- le Gondor ---------- */
  near.push(P("M2780 1000v-6h80v6z"));
  for(let i=0;i<7;i++){const y=1000-i*20,w=112-i*13,x0=2905-w/2;near.push(P(`M${x0} ${y}L${x0} ${y-18}Q2905 ${y-25} ${x0+w} ${y-18}L${x0+w} ${y}Z`));for(let k=0;k<4-Math.floor(i/2);k++)fx.push(lit(x0+8+rr(0,w-16),y-12,2.4,3.4))}
  near.push(P("M2902 862V760L2905 746L2908 760V862Z"));
  fx.push(`<circle cx="2905" cy="757" r="3" fill="#fff6dc" class="pulse"/><circle cx="2905" cy="757" r="24" fill="url(#glow)" class="pulse"/>`);
  near.push(P("M2960 1000L3080 1000L3080 996L2960 994Z"),P("M3140 1000L3150 996L3150 1000Z"));
  fx.push(`<rect x="3080" y="992" width="60" height="8" fill="#5a1e18"/><path d="M3080 996H3140" stroke="#ffe7b8" stroke-width="1.5" class="flow"/>`);
  near.push(P("M3072 1000V978h6V1000ZM3096 1000V972h6V1000ZM3120 1000V982h6V1000ZM3078 986Q3087 974 3096 986h-2Q3087 979 3080 988Z"));

  /* ---------- le Mordor ---------- */
  near.push(P("M3192 1000V902L3196 882L3200 860L3204 882L3208 902V1000Z"),P("M3182 1000V952h40V1000Z"));
  fx.push(`<circle cx="3200" cy="900" r="34" fill="url(#pale)" class="pulse"/><circle cx="3200" cy="912" r="2" fill="#eef6d2"/><circle cx="3200" cy="930" r="2" fill="#eef6d2"/><circle cx="3195" cy="962" r="2" fill="#eef6d2"/><circle cx="3207" cy="962" r="2" fill="#eef6d2"/>`);
  near.push(P("M3238 1000L3262 902L3286 1000Z"),P("M3259 904v-18h6v18z"));
  fx.push(`<path d="M3268 880l14 6M3268 880l10 14M3268 880l16-2M3274 884l2 8" stroke="#ffe7b8" stroke-width=".8" opacity=".6"/>`);
  near.push(P("M3330 1000L3405 832L3418 818L3436 818L3448 832L3525 1000Z"));
  fx.push(`<circle cx="3427" cy="816" r="46" fill="url(#fire)" class="pulse"/><ellipse cx="3427" cy="819" rx="14" ry="4.5" fill="#ffb05a"/><path d="M3420 824Q3400 880 3380 952" stroke="#ff7a33" stroke-width="3" fill="none" class="flow"/><path d="M3434 824Q3452 890 3470 962" stroke="#ff7a33" stroke-width="3" fill="none" class="flow" style="animation-delay:-.6s"/>`+smoke(3427,806,7,"#1a0a08",11,34,11));
  near.push(P("M3505 1000L3512 760L3500 740L3518 735L3522 690L3532 700L3536 640L3546 700L3556 690L3560 735L3578 740L3566 760L3574 1000Z"));
  fx.push(`<circle cx="3540" cy="702" r="28" fill="url(#fire)" class="pulse" style="animation-duration:2.2s"/><ellipse cx="3540" cy="702" rx="7" ry="2.6" fill="#ffb05a"/>`);
  [0,-5,-11].forEach(b=>fx.push(`<g fill="#140907"><use href="#wing" x="-14" y="-7" width="28" height="14"><animateMotion dur="15s" begin="${b}s" repeatCount="indefinite" path="M3450 690a90 30 0 1 0 180 0a90 30 0 1 0 -180 0"/></use></g>`));
  let orcs="";for(let i=0;i<10;i++)orcs+=`<use href="#orc" x="${3470+i*11}" y="984" width="8" height="16" class="gallop" style="animation-delay:${-i*.1}s;animation-duration:.7s"/>`;
  near.push(`<g class="drift" style="--d:-150px;animation-duration:22s">${orcs}</g>`);

  /* zones cliquables quand on regarde de loin */
  ST.forEach(s=>hits.push(`<rect class="hit" data-st="${s.id}" x="${s.b[0]}" y="${s.b[1]}" width="${s.b[2]-s.b[0]}" height="${s.b[3]-s.b[1]}" fill="transparent"/>`));

  $("#world").innerHTML=`<defs><clipPath id="seaclip"><rect x="330" y="980" width="445" height="40"/></clipPath></defs>${sky}<g>${stars}</g><g class="ghost">${ghost.join("")}</g><g fill="#7a3024">${far.join("")}</g><rect x="3000" y="-400" width="1000" height="1400" fill="url(#ash)"/><g fill="#3c130d">${mid.join("")}</g>${earth.join("")}<g fill="#140907">${near.join("")}</g><g>${fx.join("")}</g><g id="hits">${hits.join("")}</g>`;
}

/* ---------- caméra : zoom, déplacement, vol vers un lieu ---------- */
export const cam={x:WW/2,y:WH/2,w:WW};
export let camAnim=0,curSt=null,voyage=-1;
export const stage=$("#stage");
export const asp=()=>stage.clientWidth/Math.max(1,stage.clientHeight);
export function clampCam(c){
  const a=asp(),maxW=Math.max(WW,WH*a)*1.04;c.w=Math.min(maxW,Math.max(150,c.w));const h=c.w/a;
  c.x=c.w>=WW?WW/2:Math.min(WW-c.w/2,Math.max(c.w/2,c.x));
  c.y=h>=WH?WH/2:Math.min(WH-h/2,Math.max(h/2-200,c.y));
  return c;
}
export function applyCam(){
  if(!stage.clientWidth||!stage.clientHeight)return;
  clampCam(cam);const h=cam.w/asp();
  $("#world").setAttribute("viewBox",`${(cam.x-cam.w/2).toFixed(1)} ${(cam.y-h/2).toFixed(1)} ${cam.w.toFixed(1)} ${h.toFixed(1)}`);
  $("#hits").style.pointerEvents=cam.w>1300?"auto":"none";
  placeLabels();
}
export function fly(t,ms=1300){
  cancelAnimationFrame(camAnim);clampCam(t);
  if(reduced){Object.assign(cam,t);applyCam();return}
  const s={...cam},t0=performance.now();
  /* trajectoire de « grue » : on recule un peu avant de plonger vers la cible */
  const far=Math.min(1,Math.abs(s.x-t.x)/(Math.max(s.w,t.w)*1.2));
  const step=now=>{let k=Math.min(1,(now-t0)/ms);const e=k<.5?4*k*k*k:1-((-2*k+2)**3)/2;
    const arc=Math.sin(Math.PI*k)*far;
    cam.x=s.x+(t.x-s.x)*e;cam.y=s.y+(t.y-s.y)*e;
    cam.w=Math.exp(Math.log(s.w)+(Math.log(t.w)-Math.log(s.w))*e)*(1+arc*.8);
    applyCam();if(k<1)camAnim=requestAnimationFrame(step)};
  camAnim=requestAnimationFrame(step);
}
export const boxCam=b=>{const a=asp(),bw=b[2]-b[0],bh=b[3]-b[1];return {x:(b[0]+b[2])/2,y:(b[1]+b[3])/2,w:Math.max(bw,bh*a)*1.06}};
export function homeCam(){const a=asp();return a<.95?{x:1130,y:900,w:Math.max(380,640*a)}:{x:WW/2,y:WH/2,w:WW}}
export function placeLabels(){
  const W=stage.clientWidth,H=stage.clientHeight,h=cam.w/asp(),x0=cam.x-cam.w/2,y0=cam.y-h/2;
  /* Étiquettes sans chevauchement : le lieu choisi d'abord, puis les autres décalés ou masqués s'ils se gênent. */
  const placed=[],labs=$$(".lab").map(el=>{const s=STI[el.dataset.st];return {el,s,x:(s.l[0]-x0)/cam.w*W,y:(s.l[1]-y0)/h*H}});
  labs.sort((a,b)=>(b.s.id===curSt)-(a.s.id===curSt));
  for(const L of labs){
    const {el,s,x}=L;let y=L.y;el.classList.toggle("on",s.id===curSt);
    let vis=x>30&&x<W-30&&y>16&&y<H-16&&(cam.w>340||s.id===curSt);
    el.style.display=vis?"":"none";if(!vis)continue;
    const w=el.offsetWidth/2+4,hh=el.offsetHeight/2+3,hit=y=>placed.some(p=>Math.abs(p.x-x)<p.w+w&&Math.abs(p.y-y)<p.h+hh);
    const tries=[0,-2*hh,2*hh,-4*hh,4*hh].map(d=>y+d).filter(t=>t>16&&t<H-16);
    const ok=tries.find(t=>!hit(t));
    if(ok===undefined){el.style.display="none";continue}
    y=ok;placed.push({x,y,w,h:hh});el.style.left=x+"px";el.style.top=y+"px";
  }
}
export const STI=Object.fromEntries(ST.map(s=>[s.id,s]));

export function focusSt(id,fromVoyage){
  curSt=id;if(!fromVoyage)voyage=ROUTE.indexOf(id)>=0&&voyage>=0?ROUTE.indexOf(id):-1;
  fly(boxCam(STI[id].b));stPanel();
}
export function stPanel(){
  const el=$("#stpanel");el.classList.remove("fade");void el.offsetWidth;el.classList.add("fade");
  if(!curSt){
    el.innerHTML=`<div class="k">Le théâtre du monde</div><h3>D'Aman au Mordor</h3><p>Le monde est vu de côté, comme sur l'écran d'un théâtre d'ombres : l'Ouest à gauche, l'Est à droite, les terres lointaines du Nord en ombres pâles à l'arrière, et sous la terre les mines des Nains et la mer qui a englouti Númenor.</p><div class="btnrow"><button class="chip" id="vstart" type="button" aria-pressed="true">Suivre le voyage de l'Anneau</button></div><div class="k" style="margin-top:14px">Ou choisissez un lieu</div><div class="btnrow">${ST.map(s=>`<button class="chip" data-go="${s.id}" type="button">${esc(s.n)}</button>`).join("")}</div>`;
    return}
  const s=STI[curSt];
  const nav=voyage>=0?`<div class="k" style="margin-top:6px">Voyage de l'Anneau · étape ${voyage+1} sur ${ROUTE.length}</div><div class="btnrow">${voyage>0?`<button class="chip" data-vo="-1" type="button">← Étape précédente</button>`:""}${voyage<ROUTE.length-1?`<button class="chip" data-vo="1" type="button" aria-pressed="true">Étape suivante →</button>`:""}</div>`:"";
  el.innerHTML=`<div class="k">${esc(s.s)}</div><h3>${esc(s.n)}</h3><p>${esc(s.t)}</p><div class="k">Ce qui s'y est passé</div><ul class="ev">${s.ev.map(e=>`<li><b>${esc(e[0])}</b><span>${esc(e[1])}</span></li>`).join("")}</ul><div class="k">Qui y vit</div><p>${esc(s.pe)}</p><div class="k">Personnages liés</div><div class="btnrow">${s.pp.map(n=>`<button class="chip" data-pp="${esc(n)}" type="button">${esc(n)}</button>`).join("")}</div>${(()=>{const L=scenesAt(curSt);return L.length?`<div class="k">Au cinéma</div>${sceneThumbs(L,6)}`:""})()}${nav}<div class="btnrow"><button class="linkp" id="vback" type="button">Revenir à la vue d'ensemble</button></div>`;
}
$("#stpanel").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
  if(b.id==="vstart"){voyage=0;focusSt(ROUTE[0],true)}
  else if(b.dataset.go){voyage=-1;focusSt(b.dataset.go,true)}
  else if(b.dataset.vo){voyage=Math.max(0,Math.min(ROUTE.length-1,voyage+ +b.dataset.vo));focusSt(ROUTE[voyage],true)}
  else if(b.dataset.pp)goto("peuples",()=>egoGo(b.dataset.pp));
  else if(b.id==="vback"){curSt=null;voyage=-1;fly(homeCam());stPanel()}});

/* ---------- gestes : glisser, molette, pincement ---------- */
export const ptrs=new Map();export let pinch0=null,moved=0;
stage.addEventListener("pointerdown",e=>{if(e.target.closest("button"))return;stage.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,[e.clientX,e.clientY]);moved=0;cancelAnimationFrame(camAnim);stage.classList.add("drag");if(ptrs.size===2){const [a,b]=[...ptrs.values()];pinch0={d:Math.hypot(a[0]-b[0],a[1]-b[1]),w:cam.w}}});
stage.addEventListener("pointermove",e=>{if(!ptrs.has(e.pointerId))return;const p=ptrs.get(e.pointerId),dx=e.clientX-p[0],dy=e.clientY-p[1];ptrs.set(e.pointerId,[e.clientX,e.clientY]);moved+=Math.abs(dx)+Math.abs(dy);
  if(ptrs.size===2&&pinch0){const [a,b]=[...ptrs.values()];cam.w=pinch0.w*pinch0.d/Math.max(20,Math.hypot(a[0]-b[0],a[1]-b[1]))}
  else{const k=cam.w/stage.clientWidth;cam.x-=dx*k;cam.y-=dy*k}applyCam()});
export const endP=e=>{ptrs.delete(e.pointerId);if(ptrs.size<2)pinch0=null;if(!ptrs.size)stage.classList.remove("drag")};
stage.addEventListener("pointerup",e=>{endP(e);if(moved<6){const h=e.target.closest(".hit");if(h)focusSt(h.dataset.st)}});
stage.addEventListener("pointercancel",endP);
stage.addEventListener("wheel",e=>{e.preventDefault();cancelAnimationFrame(camAnim);const r=stage.getBoundingClientRect(),fx=(e.clientX-r.left)/r.width,fy=(e.clientY-r.top)/r.height,h=cam.w/asp();
  const wx=cam.x-cam.w/2+fx*cam.w,wy=cam.y-h/2+fy*h,nw=cam.w*Math.exp(e.deltaY*.0015);cam.w=nw;clampCam(cam);const nh=cam.w/asp();cam.x=wx-(fx-.5)*cam.w;cam.y=wy-(fy-.5)*nh;applyCam()},{passive:false});
$("#zin").addEventListener("click",()=>fly({...cam,w:cam.w/1.8},600));
$("#zout").addEventListener("click",()=>fly({...cam,w:cam.w*1.8},600));
$("#zall").addEventListener("click",()=>{curSt=null;voyage=-1;fly(homeCam());stPanel()});
$("#labels").addEventListener("click",e=>{const b=e.target.closest(".lab");if(b)focusSt(b.dataset.st)});
export const ro=new ResizeObserver(()=>applyCam());

export function initMonde(){
  drawWorld();
  $("#labels").innerHTML=ST.map(s=>`<button class="lab" data-st="${s.id}" type="button">${esc(s.n.split(/[,:]/)[0])}</button>`).join("");
  Object.assign(cam,homeCam());ro.observe(stage);applyCam();stPanel();
  ST.forEach(s=>addSearch(s.n,"Lieu",s.s+" "+s.t,()=>goto("monde",()=>focusSt(s.id))));
}
onShow("monde",()=>applyCam());
