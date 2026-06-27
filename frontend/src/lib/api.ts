const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token) {
    (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: "Noma'lum xatolik" }));
    throw new ApiError(res.status, error.detail || "So'rov bajarilmadi");
  }

  if (res.status === 204) return {} as T;
  return res.json();
}

export const api = {
  get: <T>(endpoint: string) => request<T>(endpoint),
  post: <T>(endpoint: string, data?: unknown) =>
    request<T>(endpoint, { method: "POST", body: JSON.stringify(data) }),
  put: <T>(endpoint: string, data?: unknown) =>
    request<T>(endpoint, { method: "PUT", body: JSON.stringify(data) }),
  patch: <T>(endpoint: string, data?: unknown) =>
    request<T>(endpoint, { method: "PATCH", body: JSON.stringify(data) }),
  delete: <T>(endpoint: string) => request<T>(endpoint, { method: "DELETE" }),

  login: async (email: string, password: string) => {
    const formData = new URLSearchParams();
    formData.append("username", email);
    formData.append("password", password);

    const res = await fetch(`${API_URL}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: formData,
    });

    if (!res.ok) {
      const error = await res.json().catch(() => ({ detail: "Kirish muvaffaqiyatsiz" }));
      throw new ApiError(res.status, error.detail);
    }

    return res.json() as Promise<{ access_token: string; token_type: string }>;
  },
};

export type User = {
  id: number;
  email: string;
  full_name: string;
  role: "user" | "admin";
  is_active: boolean;
  avatar_url: string | null;
  created_at: string;
};

export type Category = {
  id: number;
  name: string;
  color: string;
  icon: string | null;
  user_id: number | null;
  created_at: string;
};

export type Website = {
  id: number;
  name: string;
  url: string;
  description: string | null;
  logo_url: string | null;
  rating: number;
  is_favorite: boolean;
  last_opened_at: string | null;
  user_id: number;
  category_id: number | null;
  created_at: string;
  updated_at: string;
  category: Category | null;
};

export type AITool = {
  id: number;
  name: string;
  description: string | null;
  category: string;
  rating: number;
  logo_url: string | null;
  website_url: string;
  tags: string | null;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
};

export type Note = {
  id: number;
  title: string;
  content: string | null;
  tags: string | null;
  is_pinned: boolean;
  user_id: number;
  created_at: string;
  updated_at: string;
};

export type DashboardStats = {
  total_websites: number;
  active_notes: number;
  ai_tools_used: number;
  total_categories: number;
};

export type SearchResult = {
  websites: Website[];
  ai_tools: AITool[];
  notes: Note[];
};

export type Setting = {
  id: number;
  key: string;
  value: string;
  description: string | null;
  updated_at: string;
};
