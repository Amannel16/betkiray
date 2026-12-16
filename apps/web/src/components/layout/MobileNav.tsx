import { Link, useLocation } from "react-router-dom";
import { Home, Search, Heart, User, MessageSquare, Users } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";

const MobileNav = () => {
  const location = useLocation();
  const { t } = useTranslation();

  const navItems = [
    { href: "/", label: t("nav.home"), icon: Home },
    { href: "/rooms", label: t("nav.search"), icon: Search },
    { href: "/roommates", label: t("nav.roommates", "Roommates"), icon: Users },
    { href: "/favorites", label: t("nav.saved"), icon: Heart },
    { href: "/messages", label: t("nav.chat"), icon: MessageSquare },
  ];

  const isActive = (path: string) => path === "/" ? /^\/(en|am|om|ti|sid)?$/.test(location.pathname) : location.pathname === path || location.pathname.startsWith(path + "/");

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-card/95 backdrop-blur-lg border-t border-border pb-safe">
      <div className="flex items-center justify-around h-14 px-2">
        {navItems.map((item) => (
          <Link
            key={item.href}
            to={item.href}
            aria-label={item.label}
            aria-current={isActive(item.href) ? "page" : undefined}
            title={item.label}
            className={cn(
              "flex items-center justify-center p-2.5 rounded-xl transition-all",
              isActive(item.href)
                ? "text-primary bg-accent ring-1 ring-brand-orange"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            )}
          >
            <item.icon
              className={cn(
                "w-6 h-6 transition-transform",
                isActive(item.href) && "scale-110"
              )}
            />
          </Link>
        ))}
      </div>
    </nav>
  );
};

export default MobileNav;
