import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/common/BrandLogo";
import {
  Home,
  Search,
  Menu,
  X,
  Shield,
  LogOut,
  User,
  Building2,
  UserCircle,
  Bell,
  MessageSquare,
  Users,
  PlusCircle,
  Sparkles,
} from "lucide-react";
import NotificationBell from "@/components/notifications/NotificationBell";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { useTranslation } from "react-i18next";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const Header = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, profile, isAdmin, isOwner, signOut, isLoading } = useAuth();
  const { t } = useTranslation();

  const navLinks = [
    { href: "/", label: t("nav.home", "Home"), icon: Home },
    { href: "/rooms", label: t("nav.browse", "Rooms & Homes"), icon: Search },
    { href: "/roommates", label: t("nav.roommates", "Roommates"), icon: Users },
  ];

  const isActive = (path: string) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const handlePostListingClick = () => {
    if (!user) {
      navigate("/auth?mode=register&role=owner");
    } else if (isOwner || isAdmin) {
      navigate("/owner");
    } else {
      navigate("/roommates/new");
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-background/85 backdrop-blur-xl border-b border-border/70 transition-all shadow-xs">
      <div className="container flex items-center justify-between h-16 md:h-20">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <BrandLogo size="md" />
        </Link>

        {/* Desktop Navigation Tabs (Airbnb style centered/pill) */}
        <nav className="hidden md:flex items-center gap-1.5 bg-muted/60 p-1 rounded-full border border-border/50">
          {navLinks.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                to={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200",
                  active
                    ? "bg-card text-primary font-semibold ring-1 ring-brand-orange shadow-xs"
                    : "text-muted-foreground hover:text-foreground hover:bg-card/50"
                )}
              >
                <link.icon className={cn("w-4 h-4", active ? "text-primary" : "text-muted-foreground")} />
                <span>{link.label}</span>
              </Link>
            );
          })}

          {(isOwner || isAdmin) && (
            <Link
              to="/owner"
              className={cn(
                "flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200",
                isActive("/owner")
                  ? "bg-card text-primary font-semibold ring-1 ring-brand-orange shadow-xs"
                  : "text-muted-foreground hover:text-foreground hover:bg-card/50"
              )}
            >
              <Building2 className="w-4 h-4 text-primary" />
              <span>{isAdmin ? t("nav.manageRooms", "Manage") : t("nav.myRooms", "My Listings")}</span>
            </Link>
          )}

          {isAdmin && (
            <Link
              to="/admin"
              className={cn(
                "flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200",
                isActive("/admin")
                  ? "bg-card text-primary font-semibold ring-1 ring-brand-orange shadow-xs"
                  : "text-muted-foreground hover:text-foreground hover:bg-card/50"
              )}
            >
              <Shield className="w-4 h-4 text-primary" />
              <span>{t("nav.admin", "Admin")}</span>
            </Link>
          )}
        </nav>

        {/* Desktop Actions & Auth */}
        <div className="hidden md:flex items-center gap-3">
          {/* Post Listing CTA (Airbnb "Airbnb your home" style) */}
          <Button
            variant="outline"
            size="sm"
            onClick={handlePostListingClick}
            className="rounded-full border-primary/30 text-primary hover:bg-primary/5 hover:border-primary font-semibold gap-1.5 px-3.5 shadow-2xs"
          >
            <PlusCircle className="w-4 h-4 text-primary" />
            <span>{t("nav.postListing", "Post a Room")}</span>
          </Button>

          <LanguageSwitcher />

          {isLoading ? (
            <div className="w-24 h-9 bg-muted animate-pulse rounded-full" />
          ) : user ? (
            <div className="flex items-center gap-2">
              <NotificationBell />

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="gap-2.5 rounded-full border border-border/80 hover:bg-muted/80 pl-2 pr-3 py-1.5 h-10 shadow-2xs"
                  >
                    <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-primary to-orange-400 text-white flex items-center justify-center font-bold text-xs uppercase shadow-xs">
                      {profile?.name ? profile.name.charAt(0) : <User className="w-3.5 h-3.5" />}
                    </div>
                    <span className="max-w-[110px] truncate text-sm font-medium text-foreground">
                      {profile?.name || user.email}
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 rounded-xl shadow-lg border-border p-1.5">
                  <div className="px-3 py-2 border-b border-border/60 mb-1">
                    <p className="text-xs text-muted-foreground font-medium">{t("nav.signedInAs", "Signed in as")}</p>
                    <p className="text-sm font-semibold truncate text-foreground">{profile?.name || user.email}</p>
                  </div>
                  <DropdownMenuItem asChild className="rounded-lg">
                    <Link to="/profile" className="cursor-pointer">
                      <UserCircle className="w-4 h-4 mr-2 text-primary" /> {t("nav.profile", "Profile")}
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="rounded-lg">
                    <Link to="/favorites" className="cursor-pointer">
                      <Sparkles className="w-4 h-4 mr-2 text-primary" /> {t("nav.favorites", "Saved Favorites")}
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="rounded-lg">
                    <Link to="/messages" className="cursor-pointer">
                      <MessageSquare className="w-4 h-4 mr-2 text-primary" /> {t("nav.messages", "Messages")}
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="rounded-lg">
                    <Link to="/roommates/my" className="cursor-pointer">
                      <Users className="w-4 h-4 mr-2 text-emerald-500" /> {t("nav.myRoommates", "My Roommates")}
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="rounded-lg">
                    <Link to="/notifications" className="cursor-pointer">
                      <Bell className="w-4 h-4 mr-2 text-primary" /> {t("nav.notifications", "Notifications")}
                    </Link>
                  </DropdownMenuItem>
                  {(isOwner || isAdmin) && (
                    <DropdownMenuItem asChild className="rounded-lg">
                      <Link to="/owner" className="cursor-pointer">
                        <Building2 className="w-4 h-4 mr-2 text-primary" />
                        {isAdmin ? t("nav.manageRooms", "Manage Rooms") : t("nav.myRooms", "My Listings")}
                      </Link>
                    </DropdownMenuItem>
                  )}
                  {isAdmin && (
                    <DropdownMenuItem asChild className="rounded-lg">
                      <Link to="/admin" className="cursor-pointer">
                        <Shield className="w-4 h-4 mr-2 text-rose-500" />
                        {t("nav.adminDashboard", "Admin Console")}
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer text-destructive rounded-lg">
                    <LogOut className="w-4 h-4 mr-2" />
                    {t("nav.signOut", "Sign Out")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/auth">
                <Button variant="ghost" size="sm" className="rounded-full px-4 font-medium">
                  {t("nav.signIn", "Sign In")}
                </Button>
              </Link>
              <Link to="/auth?mode=register">
                <Button size="sm" className="rounded-full px-5 shadow-xs font-semibold">
                  {t("nav.getStarted", "Get Started")}
                </Button>
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Header Right */}
        <div className="flex items-center gap-2 md:hidden">
          <Button
            variant="outline"
            size="sm"
            onClick={handlePostListingClick}
            className="rounded-full px-2.5 h-8 text-xs font-semibold border-primary/40 text-primary"
          >
            <PlusCircle className="w-3.5 h-3.5 mr-1" />
            <span>Post</span>
          </Button>

          {user && <NotificationBell />}

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl bg-muted/60 hover:bg-muted transition-colors text-foreground"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-card/95 backdrop-blur-xl border-b border-border animate-slide-down shadow-lg">
          <nav className="container py-4 space-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors",
                  isActive(link.href)
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
              >
                <link.icon className="w-5 h-5" />
                {link.label}
              </Link>
            ))}

            {(isOwner || isAdmin) && (
              <Link
                to="/owner"
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors",
                  isActive("/owner")
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
              >
                <Building2 className="w-5 h-5 text-primary" />
                {isAdmin ? t("nav.manageRooms", "Manage Rooms") : t("nav.myRooms", "My Listings")}
              </Link>
            )}

            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors",
                  isActive("/admin")
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
              >
                <Shield className="w-4 h-4 text-primary" />
                {t("nav.adminDashboard", "Admin Console")}
              </Link>
            )}

            <div className="px-4 py-2">
              <LanguageSwitcher variant="outline" />
            </div>

            <div className="pt-3 border-t border-border space-y-2">
              {user ? (
                <>
                  <div className="px-4 py-2 text-xs text-muted-foreground">
                    {t("nav.signedInAs", "Signed in as")} <span className="font-semibold text-foreground">{profile?.name || user.email}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 px-4 pb-2">
                    <Link
                      to="/profile"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-2 p-2.5 rounded-lg border border-border text-xs font-semibold text-foreground hover:bg-muted"
                    >
                      <UserCircle className="w-4 h-4 text-primary" />
                      {t("nav.profile", "Profile")}
                    </Link>
                    <Link
                      to="/messages"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-2 p-2.5 rounded-lg border border-border text-xs font-semibold text-foreground hover:bg-muted"
                    >
                      <MessageSquare className="w-4 h-4 text-primary" />
                      {t("nav.messages", "Messages")}
                    </Link>
                  </div>
                  <div className="px-4">
                    <Button
                      variant="outline"
                      className="w-full rounded-xl text-destructive hover:bg-destructive/10"
                      onClick={() => {
                        handleSignOut();
                        setMobileMenuOpen(false);
                      }}
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      {t("nav.signOut", "Sign Out")}
                    </Button>
                  </div>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2 px-4 pt-1">
                  <Link to="/auth" onClick={() => setMobileMenuOpen(false)}>
                    <Button variant="outline" className="w-full rounded-xl">
                      {t("nav.signIn", "Sign In")}
                    </Button>
                  </Link>
                  <Link to="/auth?mode=register" onClick={() => setMobileMenuOpen(false)}>
                    <Button className="w-full rounded-xl">{t("nav.getStarted", "Get Started")}</Button>
                  </Link>
                </div>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;
