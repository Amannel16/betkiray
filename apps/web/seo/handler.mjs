import {catalog,documentFor,robots,sitemap} from "./render.mjs";
import {readFileSync} from "node:fs";
import {gzipSync} from "node:zlib";

let pending;
async function snapshot() {
  if (!pending) {
    const defaultApi = process.env.VERCEL && new URL(process.env.SITE_URL || "http://localhost").hostname === "betkirayet.vercel.app"
      ? "https://betkiray-2g14.vercel.app/api/v1"
      : "http://localhost:4000/api/v1";
    const api=process.env.SEO_API_URL||process.env.VITE_API_URL||defaultApi;
    pending=fetch(api.replace(/\/$/,"")+"/discovery",{signal:AbortSignal.timeout(4000)})
      .then(async r=>{
        if(!r.ok) throw Error("Inventory unavailable");
        const data=await r.json();
        if(!Array.isArray(data.items)||!Array.isArray(data.edits)) throw Error("Missing inventory");
        return catalog(data);
      }).finally(()=>{pending=undefined;});
  }
  return pending;
}
export async function handle(req,res,template) {
  const u=new URL(req.url,"http://localhost");
  if (u.pathname === "/googlecf6e653d0972d669.html") {
    const verification = readFileSync(new URL("../public/googlecf6e653d0972d669.html", import.meta.url));
    return res.writeHead(200, {"Content-Type":"text/html; charset=utf-8"}).end(verification);
  }
  const origin=new URL(process.env.SITE_URL||"http://localhost:8080").origin;
  if(!process.env.SITE_URL && (process.env.VERCEL || process.env.NODE_ENV==="production")) {
    res.setHeader("X-Robots-Tag","noindex");
    return res.writeHead(503).end("Missing SITE_URL");
  }
  const fragment=u.pathname==="/_seo";
  const path=fragment?u.searchParams.get("path")||"/":u.pathname;
  function send(status,mime,data) {
    res.statusCode=status;
    res.setHeader("Content-Type",mime+"; charset=utf-8");
    res.setHeader("Cache-Control","no-store");
    res.setHeader("Vary","Accept-Encoding");
    if(data.length>1024 && /\bgzip\b/.test(req.headers["accept-encoding"]||"")) {
      res.setHeader("Content-Encoding","gzip");
      return res.end(gzipSync(data));
    }
    res.end(data);
  }
  if(!fragment && (path==="/index.html" || path==="/en" || /^\/[a-z0-9/-]+\/$/i.test(path))) {
    res.writeHead(308,{Location:origin+(/^\/(en|index.html)$/.test(path)?"/":path.replace(/\/+$/,"")||"/")+u.search});
    return res.end();
  }
  if(path==="/robots.txt") return send(200,"text/plain",robots(origin));
  const map=path.match(/^\/sitemap(?:-([1-9]\d*))?\.xml$/);
  let c,offline=false;
  if(map || (/^\/($|rooms|roommates|guides|about|contact|am$|om$|sid$|ti$)/.test(path) && !/^\/roommates\/(new|my|.*\/edit)$/.test(path))) {
    try { c=await snapshot(); } catch { offline=true; }
  }
  if(map) {
    if(offline) return send(503,"text/plain","Inventory unavailable");
    const xml=sitemap(c,origin,Number(map[1]||0));
    return send(xml?200:404,"application/xml",xml||"");
  }
  const page=documentFor(path,c||catalog(),origin);
  if(offline && (page.status===404 || page.index)) {
    page.status=503;
    res.setHeader("Retry-After","120");
  }
  if(!page.index || fragment) res.setHeader("X-Robots-Tag","noindex");
  if(fragment) return send(200,"application/json",JSON.stringify(page));
  const shell=template||readFileSync(new URL("../dist/index.html",import.meta.url),"utf8");
  const html=shell.replace('lang="en"','lang="'+page.lang+'"')
    .replace(/<title>Betkiray<\/title>\s*<meta name="robots" content="noindex"\s*\/?>/,()=>page.head)
    .replace('<div id="root"></div>',()=>'<div id="root"><main class="discovery"><div id="public-body">'+page.body+'</div><div id="public-extra">'+page.extra+'</div></main></div>');
  return send(page.status,"text/html",html);
}
