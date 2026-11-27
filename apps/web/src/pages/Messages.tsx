import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Header from "@/components/layout/Header";
import MobileNav from "@/components/layout/MobileNav";
import { api } from "@/lib/api";
import { realtime } from "@/lib/realtime";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { MessageSquare, Send, ChevronLeft } from "lucide-react";

interface ConversationItem {
  id: string;
  roomId: string;
  renterId: string;
  ownerId: string;
  lastMessage: string | null;
  updatedAt: string;
  room?: {
    id: string;
    title: string;
    price?: number;
    city?: string;
    area?: string;
  } | null;
  renter?: { id: string; name: string } | null;
  owner?: { id: string; name: string } | null;
}

interface MessageItem {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  createdAt: string;
  isRead?: boolean;
  sender?: { id: string; name: string } | null;
}

const Messages = () => {
  const { user, isLoading } = useAuth();
  const navigate = useNavigate();
  const { id: activeId } = useParams();
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isLoading && !user) navigate("/auth");
  }, [isLoading, user, navigate]);

  const loadConversations = useCallback(async () => {
    try {
      const res = await api.get<ConversationItem[]>("/conversations");
      if (res.success && res.data) {
        setConversations(res.data);
      }
    } catch (err) {
      console.error("Failed to load conversations:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      loadConversations();
    }
  }, [user, loadConversations]);

  useEffect(() => {
    if (!activeId) {
      setMessages([]);
      return;
    }

    let isMounted = true;
    api
      .get<MessageItem[]>(`/conversations/${activeId}/messages`)
      .then((res) => {
        if (isMounted && res.success && res.data) {
          setMessages(res.data);
        }
      })
      .catch((err) => console.error("Failed to load messages:", err));

    return () => {
      isMounted = false;
    };
  }, [activeId]);

  // Realtime subscription for incoming messages
  useEffect(() => {
    const unsubscribe = realtime.subscribe("message:new", (newMsg: unknown) => {
      const msg = newMsg as MessageItem;
      if (msg.conversationId === activeId) {
        setMessages((prev) =>
          prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]
        );
      }

      setConversations((prev) =>
        prev.map((c) =>
          c.id === msg.conversationId
            ? { ...c, lastMessage: msg.content, updatedAt: msg.createdAt }
            : c
        )
      );
    });

    return () => {
      unsubscribe();
    };
  }, [activeId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const active = useMemo(
    () => conversations.find((c) => c.id === activeId) ?? null,
    [conversations, activeId]
  );

  const send = async () => {
    if (!draft.trim() || !activeId || !user) return;
    const content = draft.trim();
    setDraft("");

    try {
      const res = await api.post<MessageItem>(`/conversations/${activeId}/messages`, {
        content,
      });

      if (res.success && res.data) {
        const sentMessage = res.data;
        setMessages((prev) =>
          prev.some((m) => m.id === sentMessage.id) ? prev : [...prev, sentMessage]
        );
        setConversations((prev) =>
          prev.map((c) =>
            c.id === activeId
              ? { ...c, lastMessage: content, updatedAt: sentMessage.createdAt }
              : c
          )
        );
      }
    } catch (err) {
      console.error("Failed to send message:", err);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-muted">
      <Header />
      <main className="flex-1 container py-6 pb-24 md:pb-6">
        <h1 className="text-2xl md:text-3xl font-display font-bold mb-6">Messages</h1>

        {loading ? (
          <Skeleton className="h-72 w-full" />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Conversation list */}
            <Card className={cn("md:col-span-1", activeId && "hidden md:block")}>
              <CardContent className="p-0 divide-y divide-border max-h-[70vh] overflow-y-auto">
                {conversations.length === 0 && (
                  <div className="p-6 text-center text-muted-foreground text-sm">
                    <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    No conversations yet. Start one from a room page.
                  </div>
                )}
                {conversations.map((c) => (
                  <Link
                    key={c.id}
                    to={`/messages/${c.id}`}
                    className={cn(
                      "block p-4 hover:bg-muted transition-colors",
                      c.id === activeId && "bg-muted"
                    )}
                  >
                    <div className="font-medium text-foreground truncate">
                      {c.room?.title ?? "Listing"}
                    </div>
                    <div className="text-sm text-muted-foreground truncate">
                      {c.lastMessage ?? "No messages yet"}
                    </div>
                  </Link>
                ))}
              </CardContent>
            </Card>

            {/* Thread */}
            <Card className={cn("md:col-span-2", !activeId && "hidden md:block")}>
              <CardContent className="p-0 flex flex-col h-[70vh]">
                {!activeId ? (
                  <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm">
                    Select a conversation
                  </div>
                ) : (
                  <>
                    <div className="p-4 border-b border-border flex items-center gap-2">
                      <Link to="/messages" className="md:hidden">
                        <ChevronLeft className="w-5 h-5" />
                      </Link>
                      <div className="font-semibold truncate">
                        {active?.room?.title ?? "Conversation"}
                      </div>
                      {active && active.roomId && (
                        <Link
                          to={`/rooms/${active.roomId}`}
                          className="ml-auto text-sm text-primary hover:underline"
                        >
                          View listing
                        </Link>
                      )}
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-3">
                      {messages.map((m) => (
                        <div
                          key={m.id}
                          className={cn(
                            "max-w-[75%] rounded-xl px-3 py-2 text-sm",
                            m.senderId === user?.id
                              ? "ml-auto bg-primary text-primary-foreground"
                              : "bg-muted text-foreground"
                          )}
                        >
                          {m.content}
                        </div>
                      ))}
                      <div ref={bottomRef} />
                    </div>
                    <div className="p-3 border-t border-border flex gap-2">
                      <Input
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && send()}
                        placeholder="Type a message..."
                      />
                      <Button onClick={send} size="icon" aria-label="Send message">
                        <Send className="w-4 h-4" />
                      </Button>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </main>
      <MobileNav />
    </div>
  );
};

export default Messages;
