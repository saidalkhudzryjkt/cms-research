import axios from "axios";
import type { AxiosResponse } from "axios";
import Cookies from "js-cookie";
import type {
  Article,
  ArticlePreview,
  ArticleFilters,
  PortfolioItem,
  MediaFile,
  Category,
  TagEntity,
  ResearchItem,
  VaultItem,
  User,
  PaginatedResponse,
  ApiResponse,
} from "@/types";
import {
  mockArticleApi,
  mockPortfolioApi,
  mockAuthApi,
  mockStatsApi,
} from "./mockData";

// ─── Toggle ini ke false saat backend sudah siap ──────────────────────────────
const USE_MOCK = false;

// ─── Axios instance ───────────────────────────────────────────────────────────
const api = axios.create({
  baseURL:
    (import.meta as ImportMeta & { env?: Record<string, string> }).env
      ?.VITE_API_BASE_URL || "http://localhost:8000/api/v1",
  headers: { "Content-Type": "application/json" },
  withCredentials: true,
});

let isRefreshing = false;
let refreshPromise: Promise<string> | null = null;

api.interceptors.request.use((config) => {
  const token = Cookies.get("cms_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const originalRequest = err.config as
      | (typeof err.config & { __isRetryRequest?: boolean })
      | undefined;
    if (
      err.response?.status === 401 &&
      originalRequest &&
      !originalRequest.__isRetryRequest &&
      !String(originalRequest.url ?? "").includes("/auth/login") &&
      !String(originalRequest.url ?? "").includes("/auth/refresh")
    ) {
      if (!isRefreshing) {
        isRefreshing = true;
        refreshPromise = authApi
          .refresh()
          .then((res) => {
            const token = res.data.data.token;
            Cookies.set("cms_token", token, { expires: 1, sameSite: "strict" });
            return token;
          })
          .finally(() => {
            isRefreshing = false;
          });
      }
      try {
        const token = await refreshPromise;
        originalRequest.__isRetryRequest = true;
        originalRequest.headers = originalRequest.headers ?? {};
        originalRequest.headers.Authorization = `Bearer ${token}`;
        return api(originalRequest);
      } catch {
        Cookies.remove("cms_token");
        window.location.href = "/login";
      }
    }
    return Promise.reject(err);
  },
);

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const authApi = {
  register: (data: { username: string; email: string; password: string }) =>
    USE_MOCK
      ? mockAuthApi.register(data)
      : api.post<ApiResponse<{ user: User }>>("/auth/register", data),

  login: (email: string, password: string) =>
    USE_MOCK
      ? mockAuthApi.login(email, password)
      : api.post<ApiResponse<{ user: User; token: string }>>("/auth/login", {
          email,
          password,
        }),

  me: () =>
    USE_MOCK ? mockAuthApi.me() : api.get<ApiResponse<User>>("/auth/me"),

  refresh: () => api.post<ApiResponse<{ token: string }>>("/auth/refresh"),

  logout: () => (USE_MOCK ? mockAuthApi.logout() : api.post("/auth/logout")),
};

// ─── Articles ─────────────────────────────────────────────────────────────────
const serializeArticlePayload = (article: Partial<Article>) => {
  const payload: Record<string, unknown> = { ...article };

  if (Object.prototype.hasOwnProperty.call(payload, "coverImage")) {
    payload.cover_image = payload.coverImage;
    delete payload.coverImage;
  }

  if (Object.prototype.hasOwnProperty.call(payload, "readingTime")) {
    payload.reading_time = payload.readingTime;
    delete payload.readingTime;
  }

  if (Object.prototype.hasOwnProperty.call(payload, "status")) {
    const status = payload.status;
    if (typeof status === "string") {
      payload.status = status.toUpperCase();
    }
  }

  if (Object.prototype.hasOwnProperty.call(payload, "visibility")) {
    const visibility = payload.visibility;
    if (typeof visibility === "string") {
      payload.visibility = visibility.toUpperCase();
    }
  }

  return payload;
};

const serializeArticleFilters = (filters?: ArticleFilters) => {
  if (!filters) return filters;
  const serialized: ArticleFilters = { ...filters };

  if (typeof serialized.status === "string") {
    serialized.status =
      serialized.status.toUpperCase() as ArticleFilters["status"];
  }

  if (typeof serialized.visibility === "string") {
    serialized.visibility =
      serialized.visibility.toUpperCase() as ArticleFilters["visibility"];
  }

  return serialized;
};

const serializePortfolioPayload = (item: Partial<PortfolioItem>) => {
  const payload: Record<string, unknown> = { ...item };

  if (Object.prototype.hasOwnProperty.call(payload, "visibility")) {
    const visibility = payload.visibility;
    if (typeof visibility === "string") {
      payload.visibility = visibility.toUpperCase();
    }
  }

  return payload;
};

export const articleApi = {
  list: (filters?: ArticleFilters) =>
    USE_MOCK
      ? mockArticleApi.list(filters)
      : api.get<PaginatedResponse<Article>>("/articles", {
          params: serializeArticleFilters(filters),
        }),

  getBySlug: (slug: string) =>
    USE_MOCK
      ? mockArticleApi.getBySlug(slug)
      : api.get<ApiResponse<Article>>(`/articles/${slug}`),

  getById: (id: string) =>
    USE_MOCK
      ? mockArticleApi.getById(id)
      : api.get<ApiResponse<Article>>(`/articles/id/${id}`),

  create: (data: Partial<Article>) =>
    USE_MOCK
      ? mockArticleApi.create(data)
      : api.post<ApiResponse<Article>>(
          "/articles",
          serializeArticlePayload(data),
        ),

  update: (id: string, data: Partial<Article>) =>
    USE_MOCK
      ? mockArticleApi.update(id, data)
      : api.patch<ApiResponse<Article>>(
          `/articles/${id}`,
          serializeArticlePayload(data),
        ),

  delete: (id: string) =>
    USE_MOCK
      ? (mockArticleApi.delete(id) as Promise<
          AxiosResponse<ApiResponse<{ message: string }>>
        >)
      : api.delete<ApiResponse<{ message: string }>>(`/articles/${id}`),

  publish: (id: string) =>
    USE_MOCK
      ? (mockArticleApi.publish(id) as Promise<
          AxiosResponse<ApiResponse<Article>>
        >)
      : api.post<ApiResponse<Article>>(`/articles/${id}/publish`),

  unpublish: (id: string) =>
    USE_MOCK
      ? (mockArticleApi.unpublish(id) as Promise<
          AxiosResponse<ApiResponse<Article>>
        >)
      : api.post<ApiResponse<Article>>(`/articles/${id}/unpublish`),
};

// ─── Portfolio ────────────────────────────────────────────────────────────────
export const portfolioApi = {
  list: (visibility?: "public" | "private") =>
    USE_MOCK
      ? mockPortfolioApi.list(visibility)
      : api.get<PaginatedResponse<PortfolioItem>>("/portfolio", {
          params: {
            visibility: visibility?.toUpperCase(),
          },
        }),

  getBySlug: (slug: string) =>
    USE_MOCK
      ? mockPortfolioApi.getBySlug(slug)
      : api.get<ApiResponse<PortfolioItem>>(`/portfolio/${slug}`),

  create: (data: Partial<PortfolioItem>) =>
    USE_MOCK
      ? mockPortfolioApi.create(data)
      : api.post<ApiResponse<PortfolioItem>>(
          "/portfolio",
          serializePortfolioPayload(data),
        ),

  update: (id: string, data: Partial<PortfolioItem>) =>
    USE_MOCK
      ? mockPortfolioApi.update(id, data)
      : api.patch<ApiResponse<PortfolioItem>>(
          `/portfolio/${id}`,
          serializePortfolioPayload(data),
        ),

  delete: (id: string) =>
    USE_MOCK ? mockPortfolioApi.delete(id) : api.delete(`/portfolio/${id}`),
};

// ─── Media ────────────────────────────────────────────────────────────────────
export const mediaApi = {
  list: () =>
    USE_MOCK
      ? Promise.resolve({
          data: {
            data: [] as MediaFile[],
            total: 0,
            page: 1,
            limit: 20,
            hasMore: false,
          },
        })
      : api.get<PaginatedResponse<MediaFile>>("/media"),

  upload: (file: File, alt?: string) => {
    if (USE_MOCK) {
      const mock: MediaFile = {
        id: Date.now().toString(),
        filename: file.name,
        url: URL.createObjectURL(file),
        mimeType: file.type,
        size: file.size,
        alt,
        createdAt: new Date().toISOString(),
      };
      return Promise.resolve({ data: { data: mock } });
    }
    const form = new FormData();
    form.append("file", file);
    if (alt) form.append("alt", alt);
    return api.post<ApiResponse<MediaFile>>("/media/upload", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  delete: (id: string) =>
    USE_MOCK
      ? Promise.resolve({
          data: { message: "deleted" },
          status: 200,
          statusText: "OK",
          headers: {},
          config: {} as AxiosResponse["config"],
        } as AxiosResponse)
      : api.delete(`/media/${id}`),
};

// ─── Stats ────────────────────────────────────────────────────────────────────
export const statsApi = {
  dashboard: () =>
    USE_MOCK ? mockStatsApi.dashboard() : api.get("/stats/dashboard"),
  detailed: (period?: number) =>
    USE_MOCK
      ? Promise.resolve({
          data: {
            data: {
              period: period || 30,
              dailyViews: [],
              dailyArticles: [],
              topArticles: [],
              topCategories: [],
              userActivity: [],
            },
          },
        })
      : api.get("/stats/detailed", { params: { period } }),
};

export const categoryApi = {
  list: (params?: { page?: number; limit?: number; search?: string }) =>
    api.get<PaginatedResponse<Category>>("/categories", { params }),
  create: (data: Pick<Category, "name" | "slug" | "description">) =>
    api.post<ApiResponse<Category>>("/categories", data),
  update: (
    id: string,
    data: Partial<Pick<Category, "name" | "slug" | "description">>,
  ) => api.patch<ApiResponse<Category>>(`/categories/${id}`, data),
  delete: (id: string) => api.delete(`/categories/${id}`),
};

export const tagApi = {
  list: (params?: { page?: number; limit?: number; search?: string }) =>
    api.get<PaginatedResponse<TagEntity>>("/tags", { params }),
  create: (data: Pick<TagEntity, "name" | "slug">) =>
    api.post<ApiResponse<TagEntity>>("/tags", data),
  update: (id: string, data: Partial<Pick<TagEntity, "name" | "slug">>) =>
    api.patch<ApiResponse<TagEntity>>(`/tags/${id}`, data),
  delete: (id: string) => api.delete(`/tags/${id}`),
};

export const userApi = {
  list: (params?: { page?: number; limit?: number; search?: string }) =>
    api.get<PaginatedResponse<User>>("/users", { params }),
  updateProfile: (data: {
    username?: string;
    email?: string;
    avatar?: string;
  }) => api.patch<ApiResponse<User>>("/profile", data),
  updatePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.patch<ApiResponse<{ message: string }>>("/profile/password", data),
};

export const researchApi = {
  list: (params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: "draft" | "published" | "archived";
    visibility?: "public" | "private";
  }) => api.get<PaginatedResponse<ResearchItem>>("/research", { params }),
  getBySlug: (slug: string) =>
    api.get<ApiResponse<ResearchItem>>(`/research/${slug}`),
  create: (data: Partial<ResearchItem>) =>
    api.post<ApiResponse<ResearchItem>>("/research", data),
  update: (id: string, data: Partial<ResearchItem>) =>
    api.patch<ApiResponse<ResearchItem>>(`/research/${id}`, data),
  delete: (id: string) => api.delete(`/research/${id}`),
};

export const vaultApi = {
  list: (params?: {
    page?: number;
    limit?: number;
    search?: string;
    tier?: string;
  }) => api.get<PaginatedResponse<VaultItem>>("/vault", { params }),
  getBySlug: (slug: string) =>
    api.get<ApiResponse<VaultItem>>(`/vault/${slug}`),
  create: (data: Partial<VaultItem>) =>
    api.post<ApiResponse<VaultItem>>("/vault", data),
  update: (id: string, data: Partial<VaultItem>) =>
    api.patch<ApiResponse<VaultItem>>(`/vault/${id}`, data),
  delete: (id: string) => api.delete(`/vault/${id}`),
};

export const searchApi = {
  search: (params: {
    q: string;
    type?: "articles" | "portfolio" | "all";
    page?: number;
    limit?: number;
  }) =>
    api.get<
      ApiResponse<{
        articles: ArticlePreview[];
        portfolio: PortfolioItem[];
        total: number;
        page: number;
        limit: number;
        hasMore: boolean;
      }>
    >("/search", { params }),
};

export const passwordResetApi = {
  forgotPassword: (email: string) =>
    USE_MOCK
      ? Promise.resolve({
          data: {
            message:
              "If an account with that email exists, a password reset link has been sent.",
          },
        })
      : api.post<ApiResponse<{ message: string }>>("/password-reset/forgot", {
          email,
        }),

  resetPassword: (token: string, newPassword: string) =>
    USE_MOCK
      ? Promise.resolve({
          data: { message: "Password has been reset successfully" },
        })
      : api.post<ApiResponse<{ message: string }>>("/password-reset/reset", {
          token,
          newPassword,
        }),

  verifyToken: (token: string) =>
    USE_MOCK
      ? Promise.resolve({
          data: {
            valid: true,
            message: "Token is valid",
            email: "test@example.com",
          },
        })
      : api.get<
          ApiResponse<{ valid: boolean; message: string; email?: string }>
        >("/password-reset/verify", { params: { token } }),
};

export default api;
