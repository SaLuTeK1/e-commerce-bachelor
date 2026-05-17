export type UserRole = "CUSTOMER" | "ADMIN";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
}

export interface LoginDto {
  email: string;
  password: string;
  remember?: boolean;
}

export interface RegisterDto {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
  productCount?: number;
}

export type ProductDifficulty = "EASY" | "MEDIUM" | "HARD";

export interface ReviewSummary {
  count: number;
  average: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: Category;
  price: number;
  rating: number;
  players: string;
  minPlayers: number;
  maxPlayers: number;
  playTime: string;
  age: string;
  difficulty: ProductDifficulty;
  difficultyLabel: string;
  theme: string;
  image: string;
  gallery: string[];
  shortDescription: string;
  description: string;
  featured: boolean;
  supplements: string[];
  accessories: string[];
  publisher: string;
  language: string;
  textInGame: string;
  inBoxDetailed: string[];
  sku: string;
  barcode: string;
  youtubeEmbedUrl: string;
  stockQuantity: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
  reviewSummary?: ReviewSummary;
  relatedProducts?: Product[];
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  meta: PaginationMeta;
}

export type ProductsSort = "recommended" | "price_asc" | "price_desc" | "rating_desc" | "newest";

export interface ProductsQuery {
  category?: string;
  difficulty?: ProductDifficulty;
  difficultyLabel?: string;
  players?: number;
  featured?: boolean;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: ProductsSort;
  page?: number;
  limit?: number;
}

export interface CreateProductDto {
  name: string;
  slug: string;
  price: number;
  rating: number;
  players: string;
  minPlayers: number;
  maxPlayers: number;
  playTime: string;
  age: string;
  difficulty: ProductDifficulty;
  difficultyLabel: string;
  theme: string;
  image: string;
  gallery: string[];
  shortDescription: string;
  description: string;
  featured?: boolean;
  supplements: string[];
  accessories: string[];
  publisher: string;
  language: string;
  textInGame: string;
  inBoxDetailed: string[];
  sku: string;
  barcode: string;
  youtubeEmbedUrl: string;
  stockQuantity: number;
  isActive?: boolean;
  categoryId: string;
}

export type UpdateProductDto = Partial<CreateProductDto>;

export type OrderStatus = "PROCESSING" | "IN_TRANSIT" | "DELIVERED" | "CANCELLED";
export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED";

export interface OrderProduct {
  id: string;
  slug: string;
  name: string;
  image: string;
  price: number;
}

export interface OrderItem {
  id: string;
  quantity: number;
  unitPrice: number;
  total: number;
  product: OrderProduct;
}

export interface Order {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  statusLabel: string;
  paymentStatus: PaymentStatus;
  subtotal: number;
  shipping: number;
  total: number;
  customerName: string;
  customerEmail: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  items: OrderItem[];
  createdAt: string;
  updatedAt?: string;
}

export interface CreateOrderItemDto {
  productId: string;
  quantity: number;
}

export interface CreateOrderDto {
  customerName: string;
  customerEmail: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  items: CreateOrderItemDto[];
}

export interface OrdersQuery {
  page?: number;
  limit?: number;
  status?: OrderStatus;
}

export interface UsersQuery {
  page?: number;
  limit?: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface WishlistItem {
  id: string;
  userId: string;
  productId: string;
  product: Product;
  createdAt: string;
}

export interface WishlistResponse {
  productIds: string[];
  items: WishlistItem[];
}

export interface AddWishlistItemDto {
  productId: string;
}

export interface RemoveWishlistItemResponse {
  productId: string;
}

export type QuizQuestionId = "players" | "difficulty" | "theme" | "vibe";

export interface AiQuizRecommendationsDto {
  players: string;
  difficulty: string;
  theme: string;
  vibe: string;
  limit?: number;
}

export interface AiQuizRecommendation {
  product: Pick<Product, "id" | "slug" | "name" | "price" | "rating" | "image" | "difficulty" | "difficultyLabel">;
  score: number;
  matchedReasons: string[];
}

export interface AiQuizRecommendationsResponse {
  recommendations: AiQuizRecommendation[];
}

export type MessageRole = "user" | "ai";

export interface Message {
  id: string;
  role: MessageRole;
  text: string;
  createdAt: Date;
}

export interface ChatMessageDto {
  message: string;
}

export interface ChatMessageResponse {
  text: string;
}
