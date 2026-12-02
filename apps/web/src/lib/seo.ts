import { useEffect } from "react";

export interface SeoProps {
  title?: string;
  description?: string;
  image?: string;
  url?: string;
}

export function useSeo({ title, description, image, url }: SeoProps): void {
  useEffect(() => {
    // 1. Update Title
    const baseTitle = "Betkiray - Verified Rooms & Shared Living in Ethiopia";
    document.title = title ? `${title} | Betkiray` : baseTitle;

    // Helper to set or create meta tag
    const setMetaTag = (selector: string, attrName: string, attrVal: string, content: string) => {
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attrName, attrVal);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };

    // 2. Meta description
    if (description) {
      setMetaTag("meta[name='description']", "name", "description", description);
      setMetaTag("meta[property='og:description']", "property", "og:description", description);
      setMetaTag("meta[name='twitter:description']", "name", "twitter:description", description);
    }

    // 3. OpenGraph & Twitter Title
    const ogTitle = title ? `${title} | Betkiray` : baseTitle;
    setMetaTag("meta[property='og:title']", "property", "og:title", ogTitle);
    setMetaTag("meta[name='twitter:title']", "name", "twitter:title", ogTitle);

    // 4. OpenGraph Image
    if (image) {
      setMetaTag("meta[property='og:image']", "property", "og:image", image);
      setMetaTag("meta[name='twitter:image']", "name", "twitter:image", image);
      setMetaTag("meta[name='twitter:card']", "name", "twitter:card", "summary_large_image");
    }

    // 5. OpenGraph URL
    const pageUrl = url || window.location.href;
    setMetaTag("meta[property='og:url']", "property", "og:url", pageUrl);

    // 6. Canonical link
    let canonical = document.querySelector("link[rel='canonical']");
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", pageUrl);
  }, [title, description, image, url]);
}

