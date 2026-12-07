import { io, type Socket } from "socket.io-client";
import { getAccessToken } from "./api";

function getRealtimeEndpoint(): { origin: string; path: string } | undefined {
  if (import.meta.env.VITE_ENABLE_WS === "false") return;

  const endpoint = import.meta.env.VITE_WS_URL ||
    import.meta.env.VITE_API_URL ||
    "http://localhost:4000/api/v1";
  let url: URL;
  try {
    url = new URL(endpoint, window.location.origin);
  } catch {
    return;
  }
  if (!["http:", "https:", "ws:", "wss:"].includes(url.protocol) || url.hostname.endsWith(".vercel.app")) return;

  const basePath = url.pathname.replace(/\/api\/v1\/?$/, "").replace(/\/+$/, "");
  return { origin: url.origin, path: `${basePath}/socket.io` };
}

class RealtimeClient {
  private socket?: Socket;

  disconnect(): void {
    this.socket?.disconnect();
  }

  subscribe<T = unknown>(event: string, callback: (data: T) => void): () => void {
    const endpoint = getRealtimeEndpoint();
    if (!endpoint) return () => {};

    this.socket ??= io(endpoint.origin, {
      path: endpoint.path,
      autoConnect: false,
      auth: (sendCredentials) => sendCredentials({ token: getAccessToken() }),
    });

    const socket = this.socket;
    const listener = (data: T) => callback(data);
    socket.on(event, listener);
    if (getAccessToken() && !socket.active) socket.connect();

    return () => {
      socket.off(event, listener);
    };
  }
}

export const realtime = new RealtimeClient();
