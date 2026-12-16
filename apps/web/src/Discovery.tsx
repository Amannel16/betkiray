import { createContext, useContext, useLayoutEffect, useState, ReactNode } from "react";
import { useLocation, useParams } from "react-router-dom";
import Header from "./components/layout/Header";
import Footer from "./components/layout/Footer";
import NotFound from "./pages/NotFound";
import { track } from "./lib/analytics";
import i18n from "./i18n";
import { DiscoverySupplementContext } from "./DiscoverySupplement";

type Page = { body:string; extra:string; status:number; head?:string; lang:string };
const initial = document.getElementById("public-body");
const initialPath = window.location.pathname;
const Context = createContext<Page | null>(null);
const detail = /^\/(rooms|roommates)\/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const managed = 'title,meta[name="description"],meta[name="robots"],meta[property^="og:"],meta[name^="twitter:"],meta[name="google-site-verification"],meta[name="msvalidate.01"],link[rel="canonical"],link[hreflang],script[type="application/ld+json"]';
function head(html:string) {
  document.head.querySelectorAll(managed).forEach(node=>node.remove());
  const parsed = new DOMParser().parseFromString(html,"text/html");
  parsed.head.querySelectorAll(managed).forEach(node=>document.head.append(node));
}
export function Discovery({children}:{children:ReactNode}) {
  const {pathname} = useLocation();
  const [state,setState]=useState<{path:string;page:Page}|null>(()=>initial?{
    path:initialPath,page:{body:initial.innerHTML,extra:document.getElementById("public-extra")?.innerHTML||"",
      status:initial.innerHTML?200:404,lang:document.documentElement.lang}
  }:null);
  const page=state?.path===pathname?state.page:null;
  useLayoutEffect(()=>{
    const controller=new AbortController();
    const locale=/^\/(am|om|ti|sid)?$/.exec(pathname);
    if(locale) void i18n.changeLanguage(locale[1]||"en");
    if(!page) {
      head('<title>Betkiray</title><meta name="robots" content="noindex">');
      document.documentElement.lang="en";
      setState(null);
      if(/^\/($|am$|om$|ti$|sid$|rooms(?:\/|$)|roommates(?:\/|$)|about$|contact$|guides(?:\/|$))/.test(pathname)
        && !/^\/roommates\/(new|my|.*\/edit)$/.test(pathname)) {
        fetch("/_seo?path="+encodeURIComponent(pathname),{signal:controller.signal,credentials:"omit"})
          .then(r=>r.json()).then(data=>{
            if(!controller.signal.aborted) setState({path:pathname,page:data});
          }).catch(()=>{if(!controller.signal.aborted) setState({path:pathname,page:{body:"",extra:"",status:503,lang:"en"}});});
      }
    } else {
      if(page.head) head(page.head);
      document.documentElement.lang=page.lang;
      if(page.body) {
        track("public_view");
        if(detail.test(pathname)) track(pathname.startsWith("/rooms/")?"room_view":"roommate_view");
        else if(/^\/(rooms|roommates)\/(?!browse)/.test(pathname)) track("location_view");
      }
    }
    return ()=>controller.abort();
  },[pathname,page]);
  const standalone=/^\/(about|contact|guides)(\/|$)/.test(pathname) ||
    (/^\/(rooms|roommates)\/(?!browse$|my$|new$)/.test(pathname)&&!detail.test(pathname));
  return (
    <Context.Provider value={page}>
      <DiscoverySupplementContext.Provider value={standalone ? "" : page?.extra ?? ""}>
        {children}
      </DiscoverySupplementContext.Provider>
    </Context.Provider>
  );
}

export function Listing({children}:{children:ReactNode}) {
  const {id}=useParams();
  return detail.test("/rooms/"+id)?children:<PublicPage/>;
}
export function PublicPage() {
  const page=useContext(Context);
  if(page?.status===404) return <NotFound/>;
  return <><Header/><main className="discovery">
    {page?.body?<article dangerouslySetInnerHTML={{__html:page.body+page.extra}}/>:
      <p>{page?"Temporarily unavailable. Please try again.":"Loading…"}</p>}
  </main><Footer/></>;
}
