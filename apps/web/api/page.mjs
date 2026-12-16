import {handle} from "../seo/handler.mjs";
export default function page(req,res) {
  // Vercel supplies the matched route as a rewrite parameter.
  const url=new URL(req.url,"http://localhost");
  if(url.pathname==="/api/page") {
    url.pathname="/"+(url.searchParams.get("route")||"");
    url.searchParams.delete("route");
    req.url=url.pathname+url.search;
  }
  return handle(req,res);
}
