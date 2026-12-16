import { createContext, useContext } from "react";
import { useLocation } from "react-router-dom";
import { Compass } from "lucide-react";

export const DiscoverySupplementContext = createContext("");

export function DiscoverySupplement() {
  const html = useContext(DiscoverySupplementContext);
  const { pathname } = useLocation();
  if (!html) return null;

  return (
    <aside aria-label="Related rental information" className="border-t border-border bg-muted text-foreground">
      <div className="discovery discovery-supplement">
        {pathname === "/" && (
          <div className="mb-6 flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-orange-light text-brand-dark">
              <Compass aria-hidden="true" className="size-5" />
            </span>
            <h2 className="!my-0">Explore Betkiray</h2>
          </div>
        )}
        <div dangerouslySetInnerHTML={{ __html: html }} />
      </div>
    </aside>
  );
}
