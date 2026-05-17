import type {
  AddWishlistItemDto,
  AiQuizRecommendationsDto,
  AiQuizRecommendationsResponse,
  AuthResponse,
  Category,
  ChatMessageDto,
  ChatMessageResponse,
  CreateProductDto,
  CreateOrderDto,
  LoginDto,
  Order,
  OrdersQuery,
  PaginatedResponse,
  Product,
  ProductsQuery,
  RegisterDto,
  UpdateProductDto,
  User,
  UsersQuery,
  RemoveWishlistItemResponse,
  WishlistItem,
  WishlistResponse,
} from "@/lib/types";

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3008";
export const AUTH_TOKEN_KEY = "meeple-market-token";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public payload?: unknown
  ) {
    super(message);
    this.name = "ApiError";
  }
}

interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  token?: string | null;
  query?: object;
}

const buildUrl = (path: string, query?: ApiRequestOptions["query"]) => {
  const url = new URL(path, API_BASE_URL);

  Object.entries(query ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  });

  return url.toString();
};

const getBrowserToken = () => {
  if (typeof window === "undefined") {
    return null;
  }

  return window.localStorage.getItem(AUTH_TOKEN_KEY) ?? window.sessionStorage.getItem(AUTH_TOKEN_KEY);
};

export async function apiFetch<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const { body, headers, token, query, ...init } = options;
  const authToken = token ?? getBrowserToken();

  const response = await fetch(buildUrl(path, query), {
    ...init,
    body: body ? JSON.stringify(body) : undefined,
    cache: init.cache ?? "no-store",
    headers: {
      Accept: "application/json",
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      ...headers,
    },
  });

  const text = await response.text();
  const payload = text ? parseJson(text) : null;

  if (!response.ok) {
    throw new ApiError(getApiErrorMessage(response.status), response.status, payload);
  }

  return payload as T;
}

export const getApiErrorMessage = (status: number) => {
  if (status === 400) return "Перевірте правильність введених даних.";
  if (status === 401) return "Потрібно увійти в акаунт.";
  if (status === 404) return "Дані не знайдено.";
  if (status === 409) return "Такий запис уже існує.";

  return "Не вдалося виконати запит. Спробуйте ще раз.";
};

const parseJson = (text: string) => {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
};

export const authApi = {
  login: (body: LoginDto) =>
    apiFetch<AuthResponse>("/api/auth/login", {
      method: "POST",
      body,
    }),
  register: (body: RegisterDto) =>
    apiFetch<AuthResponse>("/api/auth/register", {
      method: "POST",
      body,
    }),
  me: (token?: string | null) =>
    apiFetch<User>("/api/auth/me", {
      token,
    }),
};

export const categoriesApi = {
  getAll: () => apiFetch<Category[]>("/api/categories"),
};

export const productsApi = {
  getAll: (query?: ProductsQuery) =>
    apiFetch<PaginatedResponse<Product>>("/api/products", {
      query,
    }),
  getBySlug: (slug: string) => apiFetch<Product>(`/api/products/slug/${encodeURIComponent(slug)}`),
  getById: (id: string) => apiFetch<Product>(`/api/products/${encodeURIComponent(id)}`),
  create: (body: CreateProductDto) =>
    apiFetch<Product>("/api/products", {
      method: "POST",
      body,
    }),
  update: (id: string, body: UpdateProductDto) =>
    apiFetch<Product>(`/api/products/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body,
    }),
  remove: (id: string) =>
    apiFetch<Product>(`/api/products/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),
};

export const ordersApi = {
  create: (body: CreateOrderDto) =>
    apiFetch<Order>("/api/orders", {
      method: "POST",
      body,
    }),
  getMine: (query?: OrdersQuery) =>
    apiFetch<PaginatedResponse<Order>>("/api/orders/my", {
      query,
    }),
  getAll: (query?: OrdersQuery) =>
    apiFetch<PaginatedResponse<Order>>("/api/orders", {
      query,
    }),
};

export const usersApi = {
  getAll: (query?: UsersQuery) =>
    apiFetch<PaginatedResponse<User>>("/api/users", {
      query,
    }),
};

export const wishlistApi = {
  getMine: () => apiFetch<WishlistResponse>("/api/wishlist"),
  add: (body: AddWishlistItemDto) =>
    apiFetch<WishlistItem>("/api/wishlist", {
      method: "POST",
      body,
    }),
  remove: (productId: string) =>
    apiFetch<RemoveWishlistItemResponse>(`/api/wishlist/${encodeURIComponent(productId)}`, {
      method: "DELETE",
    }),
};

export const aiQuizApi = {
  getRecommendations: (body: AiQuizRecommendationsDto) =>
    apiFetch<AiQuizRecommendationsResponse>("/api/ai-quiz/recommendations", {
      method: "POST",
      body,
    }),
};

export const chatApi = {
  sendMessage: (body: ChatMessageDto) =>
    apiFetch<ChatMessageResponse>("/api/chat", {
      method: "POST",
      body,
    }),
};
