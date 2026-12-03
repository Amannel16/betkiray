/**
 * Betkiray Frontend HTTP Client
 * Type-safe REST API client featuring single-flight auto-refresh on 401
 * and credentials inclusion.
 */

export interface ApiErrorResponse {
  code: string;
  message: string;
  details?: unknown;
}

export class ApiError extends Error {
  public readonly code: string;
  public readonly status: number;
  public readonly details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api/v1";

let accessToken: string | null = null;
let refreshPromise: Promise<string | null> | null = null;
let onAuthFailedCallback: (() => void) | null = null;

// Initialize access token from localStorage if present (with backwards fallback)
try {
  accessToken = localStorage.getItem("betkiray_access_token") || localStorage.getItem("yegnabet_access_token");
} catch {
  // localStorage may be unavailable
}

export function getAccessToken(): string | null {
  return accessToken;
}

export function setAccessToken(token: string | null): void {
  accessToken = token;
  try {
    if (token) {
      localStorage.setItem("betkiray_access_token", token);
      localStorage.removeItem("yegnabet_access_token");
    } else {
      localStorage.removeItem("betkiray_access_token");
      localStorage.removeItem("yegnabet_access_token");
    }
  } catch {
    // Ignore storage errors
  }
}

export function onAuthFailed(callback: () => void): void {
  onAuthFailedCallback = callback;
}

/**
 * Single-flight refresh token mutex
 */
async function refreshToken(): Promise<string | null> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include", // Sends httpOnly refresh token cookie
      });

      if (!response.ok) {
        throw new Error("Refresh token expired or invalid");
      }

      const data = await response.json();
      const newToken = data?.data?.accessToken || data?.accessToken || null;
      setAccessToken(newToken);
      return newToken;
    } catch (err) {
      setAccessToken(null);
      if (onAuthFailedCallback) {
        onAuthFailedCallback();
      }
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined | null>;
  skipAuth?: boolean;
}

export async function request<T = any>(path: string, options: RequestOptions = {}): Promise<T> {
  let url = path.startsWith("http") ? path : `${API_BASE_URL}${path.startsWith("/") ? "" : "/"}${path}`;

  if (options.params) {
    const searchParams = new URLSearchParams();
    for (const [key, value] of Object.entries(options.params)) {
      if (value !== undefined && value !== null && value !== "") {
        searchParams.append(key, String(value));
      }
    }
    const queryString = searchParams.toString();
    if (queryString) {
      url += (url.includes("?") ? "&" : "?") + queryString;
    }
  }

  const headers = new Headers(options.headers);
  if (!headers.has("Content-Type") && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  const token = getAccessToken();
  if (token && !options.skipAuth && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const fetchOptions: RequestInit = {
    ...options,
    headers,
    credentials: "include",
  };

  let response = await fetch(url, fetchOptions);

  // Auto-refresh token on 401 Unauthorized
  if (response.status === 401 && !options.skipAuth && !path.includes("/auth/refresh")) {
    const newToken = await refreshToken();
    if (newToken) {
      headers.set("Authorization", `Bearer ${newToken}`);
      response = await fetch(url, {
        ...fetchOptions,
        headers,
      });
    }
  }

  if (!response.ok) {
    let errorData: ApiErrorResponse = {
      code: "HTTP_ERROR",
      message: `Request failed with status ${response.status}`,
    };
    try {
      errorData = await response.json();
    } catch {
      // Keep fallback errorData
    }
    throw new ApiError(response.status, errorData.code, errorData.message, errorData.details);
  }

  // Handle 204 No Content
  if (response.status === 204) {
    return {} as T;
  }

  const json = await response.json();
  return json;
}

export const api = {
  get: <T = any>(path: string, params?: RequestOptions["params"]) =>
    request<T>(path, { method: "GET", params }),

  post: <T = any>(path: string, body?: any, options?: RequestOptions) =>
    request<T>(path, {
      method: "POST",
      body: body instanceof FormData ? body : JSON.stringify(body),
      ...options,
    }),

  put: <T = any>(path: string, body?: any, options?: RequestOptions) =>
    request<T>(path, {
      method: "PUT",
      body: body instanceof FormData ? body : JSON.stringify(body),
      ...options,
    }),

  patch: <T = any>(path: string, body?: any, options?: RequestOptions) =>
    request<T>(path, {
      method: "PATCH",
      body: body instanceof FormData ? body : JSON.stringify(body),
      ...options,
    }),

  delete: <T = any>(path: string, options?: RequestOptions) =>
    request<T>(path, { method: "DELETE", ...options }),

  upload: <T = any>(path: string, formData: FormData) =>
    request<T>(path, {
      method: "POST",
      body: formData,
    }),
};

