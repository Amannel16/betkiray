import { Link, Navigate } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import MobileNav from "@/components/layout/MobileNav";
import { useNotifications } from "@/hooks/useNotifications";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Trash2, Settings, Bell } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";

const Notifications = () => {
  const { user, isLoading } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead, remove } = useNotifications();

  if (!isLoading && !user) return <Navigate to="/auth" replace />;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 pb-20 md:pb-0">
        <div className="container py-8 max-w-3xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="font-display text-3xl font-bold">Notifications</h1>
              <p className="text-muted-foreground text-sm mt-1">
                {unreadCount > 0 ? `${unreadCount} unread` : "All caught up"}
              </p>
            </div>
            <div className="flex gap-2">
              {unreadCount > 0 && (
                <Button variant="outline" size="sm" onClick={markAllAsRead}>
                  <Check className="w-4 h-4 mr-1" /> Mark all read
                </Button>
              )}
              <Link to="/settings/notifications">
                <Button variant="outline" size="sm">
                  <Settings className="w-4 h-4 mr-1" /> Settings
                </Button>
              </Link>
            </div>
          </div>

          {notifications.length === 0 ? (
            <div className="text-center py-16 bg-card border border-border rounded-xl">
              <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No notifications yet</p>
            </div>
          ) : (
            <ul className="space-y-2">
              {notifications.map((n) => {
                const Body = (
                  <>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{n.title}</p>
                        {!n.is_read && <Badge variant="default" className="h-5">New</Badge>}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{n.message}</p>
                      <p className="text-xs text-muted-foreground mt-2">
                        {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
                      </p>
                    </div>
                  </>
                );
                return (
                  <li
                    key={n.id}
                    className={cn(
                      "flex items-start gap-3 p-4 rounded-xl border border-border bg-card transition-colors",
                      !n.is_read && "border-primary/30 bg-primary/5"
                    )}
                  >
                    {n.link ? (
                      <Link
                        to={n.link}
                        className="flex-1 min-w-0"
                        onClick={() => !n.is_read && markAsRead(n.id)}
                      >
                        {Body}
                      </Link>
                    ) : (
                      <button
                        className="flex-1 min-w-0 text-left"
                        onClick={() => !n.is_read && markAsRead(n.id)}
                      >
                        {Body}
                      </button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => remove(n.id)}
                      aria-label="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </main>
      <Footer />
      <MobileNav />
    </div>
  );
};

export default Notifications;
