import { useState } from "react";
import { api } from "@/lib/api";

const empty={path:"/",title:"",description:"",intro:"",image:"",indexed:true,sitemap:true};
export default function SeoEditor(){
  const [form,set]=useState(empty);
  const [notice,report]=useState("");
  return <form className="max-w-2xl space-y-4 rounded-xl bg-card p-6" onSubmit={async e=>{
    e.preventDefault();
    try {
      await api.put("/admin/seo",form);
      report("Saved. Check the public page before sharing.");
    } catch(err){report(err instanceof Error?err.message:"Save failed");}
  }}>
    <h2 className="font-bold text-xl">Public search settings</h2>
    <p>Choose an existing English page or supported location. Its path is the canonical URL. Listing details and private pages cannot be overridden.</p>
    <label className="block">Page path<input className="block border rounded p-2 w-full" value={form.path} required onChange={e=>set({...empty,path:e.target.value})}/></label>
    <button className="underline" type="button" onClick={async()=>{
      try {
        const data=await api.get<typeof empty|null>("/admin/seo",{path:form.path});
        if(data) set({...empty,...data});
        report(data?"Loaded saved settings.":"No saved settings.");
      } catch {report("Could not load settings.");}
    }}>Load saved settings</button>
    {(["title","description","intro","image"] as const).map((field,i)=><label className="block" key={field}>
      {["Title","Description","Optional public introduction","Optional image path in public directory, e.g. /cover.jpg"][i]}
      <textarea className="block border rounded p-2 w-full" required={i<2} minLength={[12,45,0,0][i]} maxLength={[85,220,1500,120][i]}
        value={form[field]} onChange={e=>set({...form,[field]:e.target.value})}/>
    </label>)}
    <label className="block"><input type="checkbox" checked={form.indexed} onChange={e=>set({...form,indexed:e.target.checked,sitemap:e.target.checked})}/> Allow indexing</label>
    <label className="block"><input type="checkbox" disabled={!form.indexed} checked={form.sitemap} onChange={e=>set({...form,sitemap:e.target.checked})}/> Include in sitemap</label>
    <button className="bg-primary text-white px-4 py-2 rounded-lg">Save settings</button>
    <p role="status">{notice}</p>
  </form>;
}
