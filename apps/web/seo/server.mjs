import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {gzipSync} from "node:zlib";
import {handle} from "./handler.mjs";
const types={js:"text/javascript",css:"text/css",svg:"image/svg+xml",jpg:"image/jpeg",png:"image/png",webp:"image/webp",woff2:"font/woff2",avif:"image/avif"};
createServer(async(req,res)=>{
  try {
    const path=new URL(req.url,"http://localhost").pathname;
    const ext=path.split(".").pop();
    if(/^\/(assets\/)?[\w.-]+$/.test(path)&&Object.hasOwn(types,ext)) {
      const file=await readFile(new URL("../dist"+path,import.meta.url));
      res.setHeader("Content-Type",types[ext]);
      res.setHeader("Cache-Control",path.startsWith("/assets/")?"public,max-age=31536000,immutable":"public,max-age=3600");
      if(["js","css","svg"].includes(ext)&&/\bgzip\b/.test(req.headers["accept-encoding"]||"")) {
        res.setHeader("Vary","Accept-Encoding");
        res.setHeader("Content-Encoding","gzip");
        return res.end(gzipSync(file));
      }
      return res.end(file);
    }
    await handle(req,res);
  } catch(e) {res.writeHead(e.code==="ENOENT"?404:500).end();}
}).listen(Number(process.env.PORT||8080));
