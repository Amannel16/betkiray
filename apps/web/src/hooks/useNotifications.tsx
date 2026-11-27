import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import { api } from "@/lib/api";
import { realtime } from "@/lib/realtime";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";
import { NotificationType } from "@yegnabet/shared";

export interface Notification {
  id: string;
  user_id?: string;
  type: NotificationType;
  title: string;
  message: string;
  link: string | null;
  is_read: boolean;
  isRead?: boolean;
  created_at: string;
  createdAt?: string;
}

interface NotificationsContextValue {
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  remove: (id: string) => Promise<void>;
  refresh: () => Promise<void>;
}

const NotificationsContext = createContext<NotificationsContextValue | null>(null);

export const NotificationsProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = useCallback(async () => {
    if (!user) {
      setNotifications([]);
      setLoading(false);
      return;
    }

    try {
      const res = await api.get<{
        success: boolean;
        data: any[];
        unreadCount: number;
      }>("/notifications", { limit: 50 });

      const mapped: Notification[] = (res.data || []).map((n) => ({
        id: n.id,
        user_id: user.id,
        type: n.type,
        title: n.title,
        message: n.message,
        link: n.link ?? null,
        is_read: n.isRead ?? n.is_read ?? false,
        created_at: n.createdAt ?? n.created_at,
      }));

      setNotifications(mapped);
    } catch {
      // Ignore fetch error
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Subscribe to realtime notification events via Socket.IO
  useEffect(() => {
    if (!user) return;

    const unsubscribe = realtime.subscribe<any>("notification:new", (n) => {
      const newNotif: Notification = {
        id: n.id || String(Date.now()),
        user_id: user.id,
        type: n.type,
        title: n.title,
        message: n.message,
        link: n.link ?? null,
        is_read: false,
        created_at: n.createdAt || new Date().toISOString(),
      };

      setNotifications((prev) => [newNotif, ...prev.filter((x) => x.id !== newNotif.id)]);
      toast({ title: newNotif.title, description: newNotif.message });
    });

    return () => {
      unsubscribe();
    };
  }, [user]);

  const markAsRead = async (id: string) => {
    try {
      await api.patch(`/notifications/${id}/read`, {});
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true, isRead: true } : n))
      );
    } catch (err) {
      console.error("Failed to mark notification read:", err);
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.patch("/notifications/read-all", {});
      setNotifications((prev) =>
        prev.map((n) => ({ ...n, is_read: true, isRead: true }))
      );
    } catch (err) {
      console.error("Failed to mark all notifications read:", err);
    }
  };

  const remove = async (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <NotificationsContext.Provider
      value={{
        notifications,
        unreadCount,
        loading,
        markAsRead,
        markAllAsRead,
        remove,
        refresh: fetchNotifications,
      }}
    >
      {children}
    </NotificationsContext.Provider>
  );
};

export const useNotifications = () => {
  const ctx = useContext(NotificationsContext);
  if (!ctx) {
    throw new Error("useNotifications must be used within a NotificationsProvider");
  }
  return ctx;
};
