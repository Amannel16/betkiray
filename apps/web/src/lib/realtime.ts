/**
 * Realtime Client for YegnaBet Web
 * Connects to the Node.js Socket.IO backend gateway or falls back to
 * periodic polling when offline/disconnected.
 */

import { getAccessToken } from "./api";

type EventCallback<T = any> = (data: T) => void;

class RealtimeClient {
  private listeners: Map<string, Set<EventCallback>> = new Map();
  private ws: WebSocket | null = null;
  private reconnectTimer: any = null;
  private isConnecting = false;

  private get wsUrl(): string {
    const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:4000/api/v1";
    const base = apiUrl.replace(/\/api\/v1\/?$/, "");
    const wsProto = base.startsWith("https") ? "wss:" : "ws:";
    const host = base.replace(/^https?:\/\//, "");
    const token = getAccessToken();
    return `${wsProto}//${host}/socket.io/?EIO=4&transport=websocket${token ? `&token=${encodeURIComponent(token)}` : ""}`;
  }

  connect(): void {
    const token = getAccessToken();
    if (!token || this.ws || this.isConnecting) return;

    this.isConnecting = true;

    try {
      this.ws = new WebSocket(this.wsUrl);

      this.ws.onopen = () => {
        this.isConnecting = false;
        // Engine.IO handshake probe response
        this.ws?.send("2probe");
      };

      this.ws.onmessage = (event) => {
        const msg = String(event.data);

        // Engine.IO ping/pong
        if (msg === "2") {
          this.ws?.send("3");
          return;
        }

        if (msg === "3probe") {
          this.ws?.send("5");
          return;
        }

        // Socket.IO event message format: "42["event_name", payload]"
        if (msg.startsWith("42")) {
          try {
            const parsed = JSON.parse(msg.substring(2));
            if (Array.isArray(parsed) && parsed.length >= 2) {
              const [eventName, payload] = parsed;
              this.dispatch(eventName, payload);
            }
          } catch {
            // Ignore malformed message
          }
        }
      };

      this.ws.onclose = () => {
        this.cleanup();
        this.scheduleReconnect();
      };

      this.ws.onerror = () => {
        this.cleanup();
        this.scheduleReconnect();
      };
    } catch {
      this.cleanup();
      this.scheduleReconnect();
    }
  }

  private scheduleReconnect(): void {
    if (this.reconnectTimer) return;
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.connect();
    }, 5000);
  }

  private cleanup(): void {
    this.isConnecting = false;
    if (this.ws) {
      try {
        this.ws.close();
      } catch {}
      this.ws = null;
    }
  }

  disconnect(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    this.cleanup();
  }

  subscribe<T = any>(event: string, callback: EventCallback<T>): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);

    // Auto-connect if not already connected
    this.connect();

    // Return unbind function
    return () => {
      const set = this.listeners.get(event);
      if (set) {
        set.delete(callback);
        if (set.size === 0) {
          this.listeners.delete(event);
        }
      }
    };
  }

  private dispatch(event: string, data: any): void {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      callbacks.forEach((cb) => {
        try {
          cb(data);
        } catch (err) {
          console.error(`Error in realtime listener for ${event}:`, err);
        }
      });
    }
  }
}

export const realtime = new RealtimeClient();

