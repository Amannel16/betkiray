import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import { pathToFileURL } from "node:url";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react(), {
    name: "public-discovery",
    configureServer(server) {
      server.middlewares.use(async (req,res,next)=>{
        if (!/^\/(?:_seo\?|robots\.txt|sitemap.*\.xml)/.test(req.url || "")) return next();
        try {
          const {handle}=await import(pathToFileURL(path.resolve(__dirname,"seo/handler.mjs")).href);
          await handle(req,res);
        } catch(e) {next(e);}
      });
    },
  }],
  build: {
    rollupOptions: {output: {manualChunks(id) {
      if (/node_modules[\\/](?:react|react-dom|react-router|react-router-dom|scheduler)[\\/]/.test(id)) return "react";
      if (/node_modules[\\/]@radix-ui[\\/]/.test(id)) return "widgets";
    }}},
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    dedupe: ["react", "react-dom"],
  },
  optimizeDeps: {
    include: ["react", "react-dom", "react-router-dom"],
  },
});
