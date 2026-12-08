import {defineConfig} from "astro/config";
import {readdir,readFile,writeFile} from "node:fs/promises";
import {join} from "node:path";
import {fileURLToPath} from "node:url";

/* Le site est écrit avec des adresses absolues (« /personnages/ », « /img/… »).
   Publié dans un sous-dossier (GitHub Pages : https://compte.github.io/depot/), on fixe BASE_PATH=/depot
   et toutes les adresses des fichiers construits sont préfixées après la construction. */
const BASE=(process.env.BASE_PATH||"").replace(/\/+$/,"");

const rebase=()=>({name:"rebase",hooks:{"astro:build:done":async({dir})=>{
  if(!BASE)return;
  const walk=async d=>(await Promise.all((await readdir(d,{withFileTypes:true}))
    .map(e=>e.isDirectory()?walk(join(d,e.name)):[join(d,e.name)]))).flat();
  const abs=/^(\s*)\/(?!\/)/;
  for(const f of await walk(fileURLToPath(dir))){
    if(!/\.(html|css|js|json)$/.test(f))continue;
    const o=await readFile(f,"utf8");let s=o;
    if(f.endsWith(".html")){
      s=s.replace(/(\s(?:href|src|action|poster|content)=)(["'])\/(?!\/)/g,`$1$2${BASE}/`);
      s=s.replace(/(\ssrcset=)(["'])([^"']*)\2/g,(m,a,q,v)=>a+q+v.split(",").map(x=>x.replace(abs,`$1${BASE}/`)).join(",")+q);
    }
    s=s.replace(/url\((["']?)\/(?!\/)/g,`url($1${BASE}/`);
    s=s.replace(/(["'`])\/search\.json/g,`$1${BASE}/search.json`);
    if(f.endsWith(".json"))s=s.replace(/("(?:h|i)":")\/(?!\/)/g,`$1${BASE}/`);
    if(s!==o)await writeFile(f,s);
  }
}}});

export default defineConfig({
  site: process.env.SITE_URL||"https://diurndesign.github.io",
  base: "/",
  trailingSlash: "ignore",
  build: {format: "directory", inlineStylesheets: "auto"},
  prefetch: {prefetchAll: true, defaultStrategy: "hover"},
  integrations: [rebase()],
});
