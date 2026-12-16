const { z } = require("zod");

// Only reviewed place labels can enter public documents. Never echo free text.
const cities = ["Addis Ababa","Hawassa","Adama","Mekelle","Bahir Dar","Gondar","Dire Dawa","Jimma","Harar","Dessie","Bishoftu","Arba Minch","Shashamane"];
const zones = ["Bole","Kazanchis","Saris","Ayat","CMC","Yeka","Arada","Kirkos","Lideta","Akaki Kality","Nifas Silk-Lafto","Gulele","Kolfe Keranio","Addis Ketema","Lemi Kura","Megenagna","Piassa","Gerji","Summit","Mexico","Old Airport"];
const facilities = ["WiFi","Air Conditioning","Parking","Kitchen","Washing Machine","Water Heater","Furnished","Balcony","Security","Gym Access","Swimming Pool","Pet Friendly","Utilities Included"];
const match = (list,value) => list.find(x => x.toLowerCase() === value.trim().toLowerCase());
function project(row, shared) {
  const city = match(cities,row.city);
  const area = city === "Addis Ababa" ? match(zones,row.area) : undefined;
  const price = Number(shared ? row.monthlyContribution : row.price);
  if (!city || !(row.bathrooms >= 0) || !(shared ? row.bedrooms > 0 : row.roomsCount > 0) || !row.area.trim() || !row.title.trim() || !row.description.trim() || !(price > 0)) return [];
  const raw = shared ? row.images[0] : row.images[0]?.url;
  let image;
  try {
    const u = new URL(raw);
    if (u.protocol === "https:" && u.origin === process.env.SEO_IMAGE_ORIGIN &&
        !u.search && !u.hash && !u.username && !u.password && !/%|@|[a-f0-9]{8}-[a-f0-9-]{27}\//i.test(u.pathname) &&
        /\.(jpe?g|png|webp|avif)$/i.test(u.pathname)) image = u.href;
  } catch { /* no public image */ }
  return [{ id: row.id, city, area, price, image, updated: row.updatedAt,
    kind: shared ? "roommates" : "rooms",
    type: shared ? row.accommodationType.replaceAll("_"," ") : "room",
    rooms: shared ? undefined : row.roomsCount, bedrooms: shared ? row.bedrooms : undefined,
    bathrooms: row.bathrooms, amenities: (shared ? row.amenities : row.facilities).filter(f => facilities.includes(f)) }];
}

async function inventory(db,now = new Date()) {
  const publicRecord = { status:"approved",deletedAt:null };
  const select = { id:true, city:true, area:true, updatedAt:true, title:true, description:true, bathrooms:true };
  const [rooms,shared,edits] = await Promise.all([
    db.room.findMany({where:{...publicRecord,owner:publicRecord,isAvailable:true,duplicateOfId:null,isDuplicateLikely:false},
      select:{...select,price:true,roomsCount:true,facilities:true,images:{select:{url:true},orderBy:{displayOrder:"asc"},take:1}}}),
    db.roommateListing.findMany({where:{...publicRecord,creator:publicRecord,listingType:"offering_shared_room",permissionConfirmed:true,availableSpaces:{gt:0},
      OR:[{expiresAt:null},{expiresAt:{gt:now}}]},
      select:{...select,monthlyContribution:true,bedrooms:true,accommodationType:true,amenities:true,images:true}}),
    db.seoPage.findMany({select:{path:true,title:true,description:true,intro:true,image:true,indexed:true,sitemap:true}})
  ]);
  return {items:[...rooms.flatMap(r=>project(r,false)),...shared.flatMap(r=>project(r,true))],edits};
}
const slug = s=>s.toLowerCase().replaceAll(" ","-");
const permitted = new Set(["/","/rooms","/roommates","/roommates/browse","/about","/contact","/guides",
  ...["renting","addis-ababa","roommates","owners","students","safety"].map(s=>"/guides/"+s),
  ...cities.flatMap(c=>["/rooms/","/roommates/"].map(prefix=>prefix+slug(c))),
  ...zones.map(a=>"/rooms/addis-ababa/"+slug(a))]);
const copy = z.string().trim().refine(s=>!/[<>@]|\d{7}/.test(s));
const editor = z.object({
  path:z.string().refine(s=>permitted.has(s)), title:copy.refine(s=>s.length>=12 && s.length<=85),
  description:copy.refine(s=>s.length>=45 && s.length<=220), intro:copy.refine(s=>s.length<=1500),
  image:z.string().regex(/^(\/[a-z0-9_-]+\.(png|webp|jpg))?$/i),
  indexed:z.boolean(), sitemap:z.boolean()
}).strict().refine(x=>x.indexed || !x.sitemap);
async function save(req,res,next) {
  const data = editor.safeParse(req.body);
  if(!data.success) return res.status(400).json({message:"Invalid public page, metadata, image or indexing settings."});
  const db = require("../db/prisma.js").prisma;
  const row = {...data.data, titleKey:data.data.title.toLowerCase().replace(/\s+/g," ")};
  try {
    res.json(await db.seoPage.upsert({where:{path:row.path},create:row,update:row}));
  } catch(e) {
    if(e.code==="P2002") return res.status(409).json({message:"Title already used."});
    next(e);
  }
}
module.exports = {inventory,editor,save};
