import { guides } from "./guides.mjs";
import { readFileSync } from "node:fs";

const languages = ["en","am","om","ti","sid"];
const locales = Object.fromEntries(languages.map(lang => [lang,JSON.parse(readFileSync(
  new URL("../src/i18n/locales/"+lang+".json",import.meta.url),"utf8"))]));
const brand = "Betkiray (ቤትኪራይ)";
const about = "An Ethiopian room rental and roommate-finding marketplace that connects people looking for accommodation with property owners and potential roommates.";
const esc = s => String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const link = (path,label) => '<a href="'+esc(path)+'">'+esc(label)+'</a>';
const section = (heading,text) => "<h2>"+esc(heading)+"</h2><p>"+esc(text)+"</p>";
const list = links => links.length ? "<ul>"+links.map(x=>"<li>"+x+"</li>").join("")+"</ul>" : "";
const slug = s=>s.toLowerCase().replaceAll(" ","-");
const pathOf = r=>"/"+r.kind+"/"+r.id;
const place = r=>[r.area,r.city].filter(Boolean).join(", ");
const price = n=>n.toLocaleString("en-US")+" ETB";
const label = r=>(r.kind==="rooms"?"Room":"Shared "+r.type)+" in "+place(r)+" · "+price(r.price)+"/month";
const cards = rows=>list(rows.slice(0,24).map(r=>link(pathOf(r),label(r)+" · "+r.id.slice(0,8))));
const home = lang=>lang==="en"?"/":"/"+lang;
const privatePaths = ["/admin","/owner","/auth","/profile","/favorites","/messages","/notifications","/settings","/roommates/new","/roommates/my"];
const privatePage = p=>privatePaths.some(x=>p===x||p.startsWith(x+"/")) || /^\/roommates\/[^/]+\/edit$/.test(p);
const common = {
  "/rooms":["Rooms for rent in Ethiopia","Compare available rooms by monthly rent, area and facilities. Open a listing to view photos and ask the owner about a viewing."],
  "/roommates":["Find a roommate in Ethiopia","Explore shared accommodation, compare monthly contributions and discuss living arrangements with potential roommates."],
  "/roommates/browse":["Browse shared rooms and roommate listings","Review available spaces, accommodation types and monthly contributions for shared homes in Ethiopia."],
  "/about":["About Betkiray",about],
  "/contact":["Contact owners and get help on Betkiray","Open a listing and sign in to message the owner or request a viewing. Use the report option on a listing to flag misleading information."],
  "/guides":["Rental guides for Ethiopia","Plan a viewing, compare neighborhoods, choose a roommate or prepare a property listing with these practical guides."]
};
const guideLinks = list(Object.entries(guides).map(([key,g])=>link("/guides/"+key,g[0])));
const contact = section("How can I contact the owner?","Sign in with an approved account and open the room to message the owner or request a viewing. Confirm availability before travelling.");
const directory = list([link("/rooms","Browse rooms"),link("/roommates","Find a roommate"),link("/guides","Rental guides"),link("/about","About Betkiray"),link("/contact","Contact and help")]);

export function catalog({items=[],edits=[]}={}) {
  const places = new Map(), records = new Map(), pages = new Map();
  for(const r of items) {
    records.set(pathOf(r),r);
    const city = "/"+r.kind+"/"+slug(r.city);
    for(const key of [city,...(r.area && r.kind==="rooms"?[city+"/"+slug(r.area)]:[])]) {
      if(!places.has(key)) places.set(key,[]);
      places.get(key).push(r);
    }
  }
  for(const [key,rows] of places) {
    // Avoid publishing a district that simply duplicates its entire city.
    if(rows.length<3 || (key.split("/").length===4 && rows.length===places.get(key.slice(0,key.lastIndexOf("/"))).length)) places.delete(key);
  }
  for(const lang of languages) {
    const t=locales[lang];
    pages.set(home(lang),{lang,group:true,
      title:lang==="en"?"Rooms for rent and roommates in Ethiopia":lang==="am"?"ቤት ኪራይ እና አብሮ መኖሪያ ሰው ፍለጋ":t.how.step1Title+" · "+t.nav.roommates,
      description:lang==="en"?about:t.how.step1Desc+" "+t.how.step2Desc,
      extra:section(t.how.step1Title,t.how.step1Desc)+section(t.how.step2Title,t.how.step2Desc)+
        list([link("/rooms",t.nav.browse),link("/roommates",t.nav.roommates)])});
  }
  for(const [key,[title,description]] of Object.entries(common)) pages.set(key,{title,description});
  for(const [key,[title,description,h,p,q,a]] of Object.entries(guides))
    pages.set("/guides/"+key,{title,description,article:true,extra:"<p>Betkiray · <time datetime=\"2026-12-16\">16 December 2026</time></p>"+section(h,p)+section(q,a)});
  const suffixes = new Map();
  for(const r of items) {
    const key=label(r)+r.id.slice(0,8);
    suffixes.set(key,(suffixes.get(key)||0)+1);
  }
  const titles=new Set([...pages.values()].map(p=>p.title.toLowerCase()));
  const overrides=new Map();
  for(const edit of edits) {
    if(!pages.has(edit.path)&&!places.has(edit.path)) continue;
    if(titles.has(edit.title.toLowerCase()) && pages.get(edit.path)?.title!==edit.title) continue;
    titles.add(edit.title.toLowerCase());
    overrides.set(edit.path,edit);
  }
  return {items,places,records,pages,overrides,suffixes};
}

function locationName(path,rows) {
  return path.split("/").length===4?place(rows[0]):rows[0].city;
}
function content(path,c) {
  const r=c.records.get(path), rows=c.places.get(path);
  const base=c.pages.get(path);
  if(!base&&!rows&&!r) return;
  let {title,description,extra="",lang="en",article=false,group=false}=base||{};
  let entity, main="", image=r?.image;
  const kind=r?.kind||rows?.[0].kind||(path.includes("roommate")?"roommates":"rooms");
  const related=[...c.places].filter(([k,l])=>k!==path && l[0].kind===kind);
  const links=list(related.sort((a,b)=>Number(b[1][0].city===(r||rows?.[0])?.city)-Number(a[1][0].city===(r||rows?.[0])?.city))
    .slice(0,12).map(([k,l])=>link(k,(kind==="rooms"?"Rent in ":"Share in ")+locationName(k,l))));
  if(r) {
    title=label(r)+" · "+(c.suffixes.get(label(r)+r.id.slice(0,8))>1?r.id:r.id.slice(0,8));
    description="Available "+r.type+" in "+place(r)+". "+price(r.price)+(r.bedrooms?" monthly contribution. ":" monthly rent. ")+
      (r.bedrooms?r.bedrooms+" bedrooms":r.rooms+" rooms")+", "+r.bathrooms+" bathrooms. "+r.amenities.slice(0,4).join(", ");
    entity={"@type":"Offer",name:title,description,price:r.price,priceCurrency:"ETB",availability:"https://schema.org/InStock",
      priceSpecification:{"@type":"UnitPriceSpecification",price:r.price,priceCurrency:"ETB",unitText:"month"},
      itemOffered:{"@type":["Accommodation","Product"],name:title,description,image,
        address:{"@type":"PostalAddress",addressLocality:r.city,addressCountry:"ET"},
        numberOfRooms:r.rooms,numberOfBedrooms:r.bedrooms,numberOfBathroomsTotal:r.bathrooms,
        amenityFeature:r.amenities.map(name=>({"@type":"LocationFeatureSpecification",name,value:true}))}};
    main=image?'<img width="640" height="400" src="'+esc(image)+'" alt="'+esc(title)+'">':"";
    const similar=c.items.filter(x=>x.kind===kind && x.city===r.city && x.id!==r.id)
      .sort((a,b)=>Number(b.area===r.area)-Number(a.area===r.area)||Number(b.type===r.type)-Number(a.type===r.type)).slice(0,4);
    extra=(kind==="rooms"?contact:section("How do I apply?","Sign in and review the household preferences before applying to share the space."))+
      (similar.length?"<h2>More in "+esc(r.city)+"</h2>"+cards(similar):"")+link("/guides/"+(kind==="rooms"?"renting":"roommates"),"Read the rental guide");
  } else if(rows) {
    const location=locationName(path,rows);
    const prices=rows.map(x=>x.price).sort((a,b)=>a-b);
    title=(kind==="rooms"?"Rooms for rent in ":"Find a roommate in ")+location;
    description="Compare "+rows.length+" available "+(kind==="rooms"?"rentals":"shared spaces")+" in "+location+" from "+price(prices[0])+" to "+price(prices.at(-1))+" per month.";
    const areas=[...new Set(rows.map(x=>x.area).filter(Boolean))];
    extra=section("What does the price include?",kind==="rooms"?"These are advertised monthly rents. Ask which utilities and deposits are separate.":"These are individual monthly contributions. Ask about bills and the full household rent.")+
      section("How do I compare locations?",(areas.length?"Listings cover "+areas.join(", ")+". ":"")+"Check travel time from "+location+" to your daily destination at the hours you expect to travel.")+cards(rows)+link("/guides","Plan a viewing");
  } else if(lang==="en") {
    const sample=c.items.filter(x=>x.kind===kind && (path!=="/guides/addis-ababa"||x.city==="Addis Ababa")).slice(0,5);
    if(path==="/") {
      const affordable = section("How do I find affordable rooms in Addis Ababa?","Choose Addis Ababa in room search, set a maximum monthly rent and compare utilities and transport before booking a viewing.");
      extra += '<div class="rental-answers"><div>'+affordable+'</div><div>'+contact+'</div></div>';
    }
    if(path==="/roommates") extra+=link("/roommates/browse","Browse available roommate listings");
    if(path==="/guides") extra+=guideLinks;
    if(path==="/contact" && /^[\w.+-]+@[\w.-]+\.[a-z]+$/i.test(process.env.PUBLIC_SUPPORT_EMAIL||""))
      extra+=link("mailto:"+process.env.PUBLIC_SUPPORT_EMAIL,process.env.PUBLIC_SUPPORT_EMAIL);
    extra+=cards(sample)+directory;
  }
  if(lang==="en") extra+=links;
  const edit=c.overrides.get(path);
  if(edit) {
    title=edit.title; description=edit.description; image=edit.image||image;
    if(edit.intro) extra="<p>"+esc(edit.intro)+"</p>"+extra;
  }
  return {title,description,extra,main,image,entity,lang,article,group,index:edit?.indexed!==false};
}

function alternates(c,origin,tag) {
  const codes=languages.filter(l=>c.overrides.get(home(l))?.indexed!==false);
  if(codes.includes("en")) codes.push("x-default");
  return codes.map(l=>'<'+tag+' rel="alternate" hreflang="'+l+'" href="'+esc(origin+(l==="x-default"?"/":home(l)))+'"/>').join("");
}
export function documentFor(path,c,origin) {
  const page=content(path,c);
  if(!page) return {status:privatePage(path)?200:404,lang:"en",index:false,head:'<title>Betkiray</title><meta name="robots" content="noindex,nofollow">',body:"",extra:""};
  const {lang,article,entity,description,group,index}=page;
  const title=page.title+" | Betkiray", url=origin+path;
  const image=page.image?new URL(page.image,origin).href:origin+"/BetKiray-Logo.png";
  const crumbs=[["/","Betkiray"]];
  const parent="/"+path.split("/")[1];
  if(parent!==path && common[parent]) crumbs.push([parent,common[parent][0]]);
  if(path!=="/" && !group) crumbs.push([path,page.title]);
  const graph=[
    {"@type":"Organization","@id":origin+"/#org",name:brand,url:origin+"/",logo:origin+"/BetKiray-Logo.png",description:about,areaServed:"Ethiopia"},
    {"@type":"WebSite","@id":origin+"/#site",name:brand,url:origin+"/",publisher:{"@id":origin+"/#org"}},
    {"@type":"WebPage",url,name:title,description,inLanguage:lang,isPartOf:{"@id":origin+"/#site"},
      mainEntity:article?{"@type":"Article",headline:page.title,description,datePublished:"2026-12-16",author:{"@id":origin+"/#org"},url}:entity},
    ...(crumbs.length>1?[{"@type":"BreadcrumbList",itemListElement:crumbs.map(([p,name],i)=>({"@type":"ListItem",position:i+1,name,item:origin+p}))}]:[])
  ];
  const tags={description,robots:index?"index,follow":"noindex,follow","og:type":article?"article":"website","og:title":title,"og:site_name":brand,
    "og:description":description,"og:image":image,"og:url":url,"twitter:card":page.image?"summary_large_image":"summary",
    "twitter:title":title,"twitter:description":description,"twitter:image":image,
    "google-site-verification":process.env.GOOGLE_SITE_VERIFICATION,"msvalidate.01":process.env.BING_SITE_VERIFICATION};
  const preload=group?'<link rel="preload" as="image" type="image/webp" imagesrcset="/hero-720.webp 720w, /hero-1280.webp 1280w, /hero-1920.webp 1920w" imagesizes="100vw" fetchpriority="high">':"";
  const head=preload+"<title>"+esc(title)+'</title><link rel="canonical" href="'+esc(url)+'">'+
    Object.entries(tags).filter(([,v])=>v).map(([k,v])=>'<meta '+(k.startsWith("og:")?"property":"name")+'="'+k+'" content="'+esc(v)+'">').join("")+
    (index&&group?alternates(c,origin,"link"):"")+
    '<script type="application/ld+json">'+JSON.stringify({"@context":"https://schema.org","@graph":graph}).replaceAll("<","\\u003c")+"</script>";
  const body='<nav>'+crumbs.slice(0,-1).map(([p,name])=>link(p,name)).join(" / ")+'</nav><h1>'+esc(page.title)+"</h1><p>"+esc(description)+"</p>"+page.main;
  return {head,body,extra:page.extra,lang,index,status:200};
}

export function sitemap(c,origin,part=0,limit=10000) {
  const keys=[...c.pages.keys(),...c.places.keys(),...c.records.keys()].filter(k=>{
    const edit=c.overrides.get(k);
    return !edit || (edit.indexed && edit.sitemap);
  }).sort();
  const count=Math.ceil(keys.length/limit);
  const xml='<?xml version="1.0" encoding="UTF-8"?>';
  const ns=' xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"';
  if(!part&&count>1) return xml+"<sitemapindex"+ns+">"+Array.from({length:count},(_,i)=>"<sitemap><loc>"+esc(origin)+"/sitemap-"+(i+1)+".xml</loc></sitemap>").join("")+"</sitemapindex>";
  if(part>count || (part && count<=1)) return null;
  const start=part?(part-1)*limit:0;
  return xml+"<urlset"+ns+' xmlns:xhtml="http://www.w3.org/1999/xhtml">'+keys.slice(start,start+limit).map(k=>{
    const date=c.records.get(k)?.updated;
    return "<url><loc>"+esc(origin+k)+"</loc>"+(date?"<lastmod>"+new Date(date).toISOString()+"</lastmod>":"")+
      (c.pages.get(k)?.group?alternates(c,origin,"xhtml:link"):"")+"</url>";
  }).join("")+"</urlset>";
}
export const robots = origin=>["User-agent: *","Allow: /",...privatePaths.map(p=>"Disallow: "+p),"Disallow: /roommates/*/edit","Disallow: /_seo","Disallow: /api/","Sitemap: "+origin+"/sitemap.xml",""].join("\n");

