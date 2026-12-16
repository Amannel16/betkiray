import {test} from "node:test";
import assert from "node:assert/strict";
import {createServer} from "node:http";
import {handle} from "../handler.mjs";

test("built HTML, query strings, private routes and unavailable inventory",async t=>{
  let offline=false;
  const inventory=createServer((req,res)=>{
    if(offline) return res.writeHead(503).end();
    res.end(JSON.stringify({items:[],edits:[]}));
  });
  const site=createServer((req,res)=>handle(req,res));
  for(const s of [inventory,site]){
    await new Promise(done=>s.listen(0,"127.0.0.1",done));
    t.after(()=>s.close());
  }
  const origin=process.env.SITE_URL="http://127.0.0.1:"+site.address().port;
  process.env.SEO_API_URL="http://127.0.0.1:"+inventory.address().port;
  const get=path=>fetch(origin+path);
  const html=await (await get("/rooms?sort=price&page=2")).text();
  assert.match(html,/<h1>Rooms for rent in Ethiopia<\/h1>/);
  assert.equal(html.match(/<title>/g).length,1);
  assert.ok(html.includes('rel="canonical" href="'+origin+'/rooms"'));
  assert.ok(!html.includes("noindex"));
  assert.match(html,/src="\/assets\/index-/);
  const translated=await (await get("/am")).text();
  assert.ok(translated.includes('lang="am"'));
  assert.match(translated,/hreflang="x-default"/);
  const guide=await (await get("/guides/students")).text();
  assert.match(guide,/campus gate/);
  assert.match(guide,/application\/ld\+json/);
  assert.equal((await get("/messages/123")).headers.get("x-robots-tag"),"noindex");
  assert.equal((await get("/rooms/missing")).status,404);
  assert.equal((await get("/rooms/")).url,origin+"/rooms");
  assert.equal((await get("/_seo?path=/rooms")).headers.get("x-robots-tag"),"noindex");
  assert.match(await (await get("/robots.txt")).text(),/sitemap.xml/);
  assert.match(await (await get("/sitemap.xml")).text(),/<urlset/);
  offline=true;
  assert.equal((await get("/sitemap.xml")).status,503);
  assert.equal((await get("/rooms")).status,503);
  assert.equal((await get("/owner")).status,200);
});
