import {test} from "node:test";
import assert from "node:assert/strict";
import {catalog,documentFor,sitemap,robots} from "../render.mjs";
import discovery from "../../../api/src/services/discovery.js";

const origin="https://example.test";
const rows=Array.from({length:6},(_,i)=>({
 id:"0000000"+i+"-aaaa-bbbb-cccc-000000000000",city:"Addis Ababa",area:i<3?"Bole":"CMC",
 title:"private@example.test",description:"private@example.test",price:100+i,roomsCount:2,bathrooms:1,
 facilities:["WiFi","private@example.test"],images:[],updatedAt:new Date(0)
}));
async function snapshot(data=rows){
  return discovery.inventory({
    room:{findMany:({where,select})=>{
      assert.equal(where.status,"approved");
      assert.equal(where.deletedAt,null);
      assert.equal(where.isAvailable,true);
      assert.deepEqual(where.owner,{status:"approved",deletedAt:null});
      assert.equal(select.owner,undefined);
      assert.equal(select.latitude,undefined);
      return data;
    }},
    roommateListing:{findMany:({where})=>{
      assert.equal(where.permissionConfirmed,true);
      assert.equal(where.status,"approved");
      assert.equal(where.deletedAt,null);
      assert.ok(where.OR[1].expiresAt.gt instanceof Date);
      return [{...rows[1],monthlyContribution:99,amenities:[],accommodationType:"studio",bedrooms:1}];
    }},
    seoPage:{findMany:()=>[]}
  });
}
const data=await snapshot();
const c=catalog(data);
const doc=path=>documentFor(path,c,origin);
const paths=xml=>Array.from(xml.matchAll(/<loc>https:\/\/example.test([^<]+)<\/loc>/g),m=>m[1]);
const all=paths(sitemap(c,origin));
test("all public URLs have unique titles, descriptions, canonical, JSON-LD and working links",()=>{
  const seen=new Set();
  for(const path of all) {
    const {head,body,extra,index,status}=doc(path);
    assert.equal(index,true,path);
    assert.equal(status,200);
    assert.ok(head.includes('rel="canonical" href="'+origin+path+'"'));
    assert.match(head,/name="description" content="[^"]{15,}"/);
    const title=head.match(/<title>(.*?)<\/title>/)[1];
    assert.ok(!seen.has(title),title);
    seen.add(title);
    const graph=JSON.parse(head.match(/ld\+json">(.*?)<\/script>/)[1]);
    assert.equal(graph["@graph"][2].url,origin+path);
    for(const [,target] of (body+extra).matchAll(/href="(\/[^"]*)"/g)) assert.ok(all.includes(target),target);
    assert.doesNotMatch(head+body+extra,/private@example|latitude|longitude/);
  }
  assert.equal(all.length,new Set(all).size);
});
test("room and roommate specifications are distinguished",()=>{
  const room=doc("/rooms/"+rows[0].id);
  assert.match(room.head,/100 ETB/);
  assert.match(room.head,/WiFi/);
  assert.doesNotMatch(room.head,/numberOfBedrooms/);
  assert.match(doc("/roommates/"+rows[1].id).head,/monthly contribution/);
});
test("locations need useful inventory and disappear with removed listings",async()=>{
  assert.ok(all.includes("/rooms/addis-ababa/bole"));
  const reduced=catalog(await snapshot(rows.slice(1)));
  const xml=sitemap(reduced,origin);
  assert.ok(!xml.includes(rows[0].id));
  assert.ok(!xml.includes("/rooms/addis-ababa/bole"));
  assert.equal(documentFor("/rooms/"+rows[0].id,reduced,origin).status,404);
});
test("incomplete records are omitted",async()=>{
  const {items}=await snapshot([{...rows[0],title:" "},{...rows[1],price:0}]);
  assert.ok(items.every(x=>x.kind!=="rooms"));
});
test("translated homepages are reciprocal, listings have no invented translations",()=>{
  const homes=["/","/am","/om","/ti","/sid"];
  const hreflang=p=>doc(p).head.match(/<link rel="alternate"[^>]+>/g);
  for(const p of homes) {assert.equal(hreflang(p).length,6); assert.deepEqual(hreflang(p),hreflang("/"));}
  assert.equal(hreflang("/rooms"),null);
});
test("private and unknown paths stay noindex and outside sitemap",()=>{
  for(const p of ["/admin","/profile","/messages","/auth","/favorites","/owner","/roommates/my","/roommates/new","/roommates/abc/edit","/settings/notifications","/unknown"]) {
    assert.match(doc(p).head,/noindex/);
    assert.ok(!all.includes(p));
  }
  assert.match(robots(origin),/^User-agent: \*\nAllow: \/\nDisallow: \/admin/);
  assert.ok(robots(origin).includes("Sitemap: "+origin+"/sitemap.xml"));
});
test("sitemap index chunks reconstruct the same URL set",()=>{
  const chunks=paths(sitemap(c,origin,0,5));
  assert.ok(chunks.length>1);
  assert.deepEqual(chunks.flatMap((_,i)=>paths(sitemap(c,origin,i+1,5))),all);
});
test("admin cannot create private canonicals or inject markup",()=>{
  const edit={path:"/about",indexed:false,sitemap:false,title:"About this service",intro:"",description:"Read more about finding rooms and roommates in Ethiopia.",image:""};
  assert.ok(discovery.editor.safeParse(edit).success);
  for(const bad of [{path:"/admin"},{canonical:"https://example.test"},{title:"<script>alert(1)"},{description:""},{sitemap:true}])
    assert.ok(!discovery.editor.safeParse({...edit,...bad}).success);
  const edited=catalog({...data,edits:[edit]});
  assert.equal(documentFor("/about",edited,origin).index,false);
  assert.ok(!paths(sitemap(edited,origin)).includes("/about"));
});
