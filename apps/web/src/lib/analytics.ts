const id=import.meta.env.VITE_GA_ID;
type EventName="public_view"|"room_view"|"roommate_view"|"location_view"|"search"|"contact_owner"|"sign_up"|"listing_approved";
let started=false;
const queue=(window as Window & {dataLayer?:unknown[]}).dataLayer ??= [];
// GA reads the Arguments object queued before its script loads.
function gtag(...args:unknown[]) {
  // eslint-disable-next-line prefer-rest-params
  queue.push(arguments);
}
export function track(event:EventName) {
  if(!/^G-[A-Z0-9]+$/.test(id||"")) return;
  try { if(localStorage.getItem("analytics-consent")!=="granted") return; } catch { return; }
  if(!started) {
    started=true;
    const script=document.createElement("script");
    script.async=true;
    script.src="https://www.googletagmanager.com/gtag/js?id="+id;
    document.head.append(script);
    gtag("js",new Date());
    gtag("config",id,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,
      page_location:location.origin+"/",page_referrer:"",page_title:"Betkiray"});
  }
  const ref=document.referrer?new URL(document.referrer).hostname:"";
  const source=/(^|\.)(google|bing|duckduckgo|yahoo)\.[a-z.]+$/.test(ref)?ref:"";
  gtag("event",event==="public_view"?"page_view":event,{
    page_location:document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href||location.origin+"/",
    page_referrer:source?"https://"+source+"/":"",page_title:"Betkiray"
  });
}
document.addEventListener("click",e=>{
  if(e.target instanceof Element && e.target.closest('[data-event="contact_owner"]')) track("contact_owner");
});
