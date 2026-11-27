import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import MobileNav from "@/components/layout/MobileNav";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/lib/api";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";

type Prefs = Record<string, boolean>;

const CATEGORIES: { key: string; label: string; description: string }[] = [
  { key: "listing_approved", label: "Listing approved/rejected", description: "When an admin reviews your listing." },
  { key: "referral_success", label: "Referral converted", description: "When someone you referred is approved." },
  { key: "reward_earned", label: "Reward earned", description: "Free boost credits or contributor badges." },
  { key: "new_message", label: "New message", description: "Direct messages from owners or renters." },
  { key: "price_drop", label: "Price drop on a wishlisted room", description: "When a saved room becomes cheaper." },
  { key: "saved_search_match", label: "New match for a saved search", description: "When a new listing fits a saved filter." },
  { key: "boost_expiring", label: "Boost about to expire", description: "Warning 3 days before a paid boost ends." },
];

const NotificationSettings = () => {
  const { user, isLoading } = useAuth();
  const [prefs, setPrefs] = useState<Prefs | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    api
      .get<Prefs>("/notifications/preferences")
      .then((res) => {
        if (res.success && res.data) {
          setPrefs(res.data);
        }
      })
      .catch((err) => {
        console.error("Failed to load preferences:", err);
      });
  }, [user]);

  if (!isLoading && !user) return <Navigate to="/auth" replace />;

  const updatePref = async (column: string, value: boolean) => {
    if (!prefs || !user) return;
    const oldPrefs = { ...prefs };
    setPrefs({ ...prefs, [column]: value });
    setSaving(true);

    try {
      const res = await api.put<Prefs>("/notifications/preferences", {
        [column]: value,
      });
      if (!res.success) {
        throw new Error(res.message || "Failed to update preference");
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Couldn't save preference";
      toast({ title: "Couldn't save", description: msg, variant: "destructive" });
      setPrefs(oldPrefs);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 pb-20 md:pb-0">
        <div className="container py-8 max-w-3xl">
          <h1 className="font-display text-3xl font-bold mb-2">Notification Settings</h1>
          <p className="text-muted-foreground mb-6">
            Choose how you want to be notified. {saving && <Loader2 className="inline w-3 h-3 animate-spin ml-1" />}
          </p>

          {!prefs ? (
            <div className="text-center py-8">
              <Loader2 className="w-6 h-6 animate-spin mx-auto text-primary" />
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-[1fr_auto_auto] gap-x-6 gap-y-1 items-center text-xs font-medium text-muted-foreground px-4">
                <span></span>
                <span className="text-center w-16">In-app</span>
                <span className="text-center w-16">Email</span>
              </div>
              {CATEGORIES.map((cat) => (
                <div
                  key={cat.key}
                  className="grid grid-cols-[1fr_auto_auto] gap-x-6 items-center bg-card border border-border rounded-xl p-4"
                >
                  <div>
                    <Label className="font-medium">{cat.label}</Label>
                    <p className="text-xs text-muted-foreground mt-0.5">{cat.description}</p>
                  </div>
                  <div className="w-16 flex justify-center">
                    <Switch
                      checked={prefs[`${cat.key}_in_app`] ?? true}
                      onCheckedChange={(v) => updatePref(`${cat.key}_in_app`, v)}
                    />
                  </div>
                  <div className="w-16 flex justify-center">
                    <Switch
                      checked={prefs[`${cat.key}_email`] ?? true}
                      onCheckedChange={(v) => updatePref(`${cat.key}_email`, v)}
                    />
                  </div>
                </div>
              ))}
              <p className="text-xs text-muted-foreground mt-4">
                Email delivery activates automatically once an email domain is configured for the project.
              </p>
            </div>
          )}
        </div>
      </main>
      <Footer />
      <MobileNav />
    </div>
  );
};

export default NotificationSettings;
