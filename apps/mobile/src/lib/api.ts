import * as SecureStore from "expo-secure-store";
import Constants from "expo-constants";
import { Platform } from "react-native";

const ACCESS_TOKEN_KEY = "betkiray_access_token";
const REFRESH_TOKEN_KEY = "betkiray_refresh_token";
const LEGACY_ACCESS_TOKEN_KEY = "yegnabet_access_token";
const LEGACY_REFRESH_TOKEN_KEY = "yegnabet_refresh_token";

const getBaseUrl = (): string => {
  const extra = (Constants.expoConfig?.extra ?? {}) as { apiUrl?: string };
  if (extra.apiUrl) return extra.apiUrl;
  if (process.env.EXPO_PUBLIC_API_URL) return process.env.EXPO_PUBLIC_API_URL;

  // Smart defaults for local development
  if (Platform.OS === "android") {
    return "http://10.0.2.2:4000/api/v1";
  }
  return "http://localhost:4000/api/v1";
};

export const API_BASE_URL = getBaseUrl();

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  code?: string;
  details?: unknown;
  nextCursor?: string | null;
  [key: string]: unknown;
}

export class ApiError extends Error {
  code: string;
  status: number;
  details?: unknown;

  constructor(message: string, status: number, code = "UNKNOWN_ERROR", details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

// In-memory token cache for performance
let cachedAccessToken: string | null = null;
let refreshPromise: Promise<string | null> | null = null;

export const tokenStorage = {
  async getAccessToken(): Promise<string | null> {
    if (cachedAccessToken) return cachedAccessToken;
    try {
      cachedAccessToken =
        (await SecureStore.getItemAsync(ACCESS_TOKEN_KEY)) ||
        (await SecureStore.getItemAsync(LEGACY_ACCESS_TOKEN_KEY));
      return cachedAccessToken;
    } catch {
      return null;
    }
  },

  async getRefreshToken(): Promise<string | null> {
    try {
      return (
        (await SecureStore.getItemAsync(REFRESH_TOKEN_KEY)) ||
        (await SecureStore.getItemAsync(LEGACY_REFRESH_TOKEN_KEY))
      );
    } catch {
      return null;
    }
  },

  async setTokens(tokens: { accessToken: string; refreshToken?: string }): Promise<void> {
    cachedAccessToken = tokens.accessToken;
    try {
      await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, tokens.accessToken);
      await SecureStore.deleteItemAsync(LEGACY_ACCESS_TOKEN_KEY).catch(() => {});
      if (tokens.refreshToken) {
        await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, tokens.refreshToken);
        await SecureStore.deleteItemAsync(LEGACY_REFRESH_TOKEN_KEY).catch(() => {});
      }
    } catch (err) {
      console.warn("Failed to save tokens to SecureStore:", err);
    }
  },

  async clearTokens(): Promise<void> {
    cachedAccessToken = null;
    try {
      await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
      await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
      await SecureStore.deleteItemAsync(LEGACY_ACCESS_TOKEN_KEY).catch(() => {});
      await SecureStore.deleteItemAsync(LEGACY_REFRESH_TOKEN_KEY).catch(() => {});
    } catch (err) {
      console.warn("Failed to clear tokens from SecureStore:", err);
    }
  },
};

async function refreshAccessToken(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    try {
      const refreshToken = await tokenStorage.getRefreshToken();
      if (!refreshToken) {
        await tokenStorage.clearTokens();
        return null;
      }

      const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      });

      if (!res.ok) {
        await tokenStorage.clearTokens();
        return null;
      }

      const data = await res.json();
      if (data.success && data.data?.accessToken) {
        await tokenStorage.setTokens({
          accessToken: data.data.accessToken,
          refreshToken: data.data.refreshToken,
        });
        return data.data.accessToken;
      }

      await tokenStorage.clearTokens();
      return null;
    } catch (err) {
      console.error("Token refresh failed:", err);
      await tokenStorage.clearTokens();
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

async function request<T = unknown>(
  endpoint: string,
  options: RequestInit = {},
  retry = true
): Promise<ApiResponse<T>> {
  const token = await tokenStorage.getAccessToken();
  const headers = new Headers(options.headers || {});

  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const isFormData = options.body instanceof FormData;
  if (!isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const url = `${API_BASE_URL}${cleanEndpoint}`;

  try {
    const response = await fetch(url, { ...options, headers });

    // Handle token expiration & automatic refresh
    if (response.status === 401 && retry) {
      const newToken = await refreshAccessToken();
      if (newToken) {
        return request<T>(endpoint, options, false);
      }
    }

    const contentType = response.headers.get("content-type");
    const isJson = contentType && contentType.includes("application/json");
    const body = isJson ? await response.json() : await response.text();

    if (!response.ok) {
      const msg = typeof body === "object" && body?.message ? body.message : response.statusText;
      const code = typeof body === "object" && body?.code ? body.code : "HTTP_ERROR";
      const details = typeof body === "object" ? body?.details : undefined;
      throw new ApiError(msg, response.status, code, details);
    }

    return body as ApiResponse<T>;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError((error as Error).message || "Network request failed", 0, "NETWORK_ERROR");
  }
}

export const api = {
  get: <T = unknown>(endpoint: string, query?: Record<string, unknown>) => {
    let url = endpoint;
    if (query) {
      const params = new URLSearchParams();
      Object.entries(query).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== "") {
          params.append(k, String(v));
        }
      });
      const qs = params.toString();
      if (qs) url += `${url.includes("?") ? "&" : "?"}${qs}`;
    }
    return request<T>(url, { method: "GET" });
  },

  post: <T = unknown>(endpoint: string, body?: unknown) =>
    request<T>(endpoint, {
      method: "POST",
      body: body ? JSON.stringify(body) : undefined,
    }),

  patch: <T = unknown>(endpoint: string, body?: unknown) =>
    request<T>(endpoint, {
      method: "PATCH",
      body: body ? JSON.stringify(body) : undefined,
    }),

  put: <T = unknown>(endpoint: string, body?: unknown) =>
    request<T>(endpoint, {
      method: "PUT",
      body: body ? JSON.stringify(body) : undefined,
    }),

  delete: <T = unknown>(endpoint: string) =>
    request<T>(endpoint, { method: "DELETE" }),

  upload: <T = unknown>(endpoint: string, formData: FormData) =>
    request<T>(endpoint, {
      method: "POST",
      body: formData,
    }),

  registerPushToken: (pushToken: string) =>
    request("/users/me/push-token", {
      method: "POST",
      body: JSON.stringify({ pushToken }),
    }),
};

