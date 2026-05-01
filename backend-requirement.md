# Backend Requirements

## 1. Project Overview

This backend will power a board game e-commerce store for the current Next.js frontend. The frontend currently uses local mock data for catalog browsing, product detail pages, cart/checkout UI, mock authentication, a user profile page, order history, and an AI-style quiz that recommends products based on user answers.

The backend must replace the current mock data with persistent APIs while keeping the same frontend domain model:

- Customers can register, log in, and view their profile.
- Customers can browse board games by category, player count, difficulty, featured status, rating, and price.
- Customers can view product details including gallery images, description, publisher data, game metadata, supplements, accessories, box contents, SKU, barcode, and video URL.
- Customers can create orders from cart items and view their own order history.
- Customers can submit quiz answers and receive product recommendations.
- Product and category names/content may remain Ukrainian because this is the store language, but API, database, DTO, and code naming should be English.

## 2. Technology Stack

- Runtime: Node.js
- Backend Framework: NestJS
- Language: TypeScript
- ORM: Prisma ORM
- Database: PostgreSQL
- Authentication: JWT access tokens, with optional refresh-token support
- Password Hashing: bcrypt or argon2
- Validation: class-validator and class-transformer
- API Style: REST JSON API
- Recommended API Prefix: `/api`

## 3. Current Frontend Assumptions

### Authentication

The current frontend stores a mock user in browser storage under `meeple-market-user`.

Current mock credentials:

- Email: `admin@gmail.com`
- Password: `admin123!`
- User name: `Адміністратор`

Backend implementation should replace this with real persisted users and JWT authentication. The frontend will eventually call `/auth/login`, `/auth/register`, and `/auth/me` instead of reading localStorage directly.

### Catalog Filters

The catalog currently supports:

- Category filter by category id: `strategy`, `family`, `adventure`, `party`
- Player count filter: `1-2`, `3-4`, `5+`
- Difficulty filter: `Легка`, `Середня`, `Висока`
- Sorting:
  - Featured first, then rating
  - Price ascending
  - Price descending
  - Rating descending

### AI Quiz Recommendation Logic

The current quiz collects answers for:

- `players`: `Соло або удвох`, `3-4 гравці`, `Велика компанія`
- `difficulty`: `Легка`, `Середня`, `Висока`
- `theme`: `Природа`, `Середньовіччя`, `Залізниці`, `Асоціації`
- `vibe`: `Спокійна`, `Змагальна`, `Сюжетна`

Current scoring:

- If desired player count is within `minPlayers` and `maxPlayers`: +3
- If selected difficulty equals product difficulty: +3
- If selected theme equals product theme: +2
- If vibe is `Сюжетна` and category is `Пригодницькі`: +2
- If vibe is `Змагальна` and category is `Стратегічні`: +2
- If vibe is `Спокійна` and difficulty is not `Висока`: +1
- Sort by score descending, then rating descending
- Return top 3 products

## 4. Database Schema

Use Prisma with PostgreSQL. IDs should be UUIDs for new records. Seeded products/categories can preserve stable slugs and SKU/barcode values.

### Prisma Schema Draft

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum UserRole {
  CUSTOMER
  ADMIN
}

enum ProductDifficulty {
  EASY
  MEDIUM
  HARD
}

enum OrderStatus {
  PROCESSING
  IN_TRANSIT
  DELIVERED
  CANCELLED
}

enum PaymentStatus {
  PENDING
  PAID
  FAILED
  REFUNDED
}

model User {
  id           String   @id @default(uuid())
  name         String
  email        String   @unique
  passwordHash String
  role         UserRole @default(CUSTOMER)

  orders  Order[]
  reviews Review[]

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Category {
  id          String @id @default(uuid())
  slug        String @unique
  name        String
  description String
  icon        String

  products Product[]

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Product {
  id               String            @id @default(uuid())
  slug             String            @unique
  name             String
  price            Int
  rating           Float             @default(0)
  players          String
  minPlayers       Int
  maxPlayers       Int
  playTime         String
  age              String
  difficulty       ProductDifficulty
  difficultyLabel  String
  theme            String
  image            String
  gallery          String[]
  shortDescription String
  description      String
  featured         Boolean           @default(false)
  supplements      String[]
  accessories      String[]
  publisher        String
  language         String
  textInGame       String
  inBoxDetailed    String[]
  sku              String            @unique
  barcode          String            @unique
  youtubeEmbedUrl  String
  stockQuantity    Int               @default(0)
  isActive         Boolean           @default(true)

  categoryId String
  category   Category @relation(fields: [categoryId], references: [id], onDelete: Restrict)

  orderItems OrderItem[]
  reviews    Review[]

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([categoryId])
  @@index([featured])
  @@index([difficulty])
  @@index([minPlayers, maxPlayers])
  @@index([price])
  @@index([rating])
}

model Order {
  id            String        @id @default(uuid())
  orderNumber   String        @unique
  status        OrderStatus   @default(PROCESSING)
  paymentStatus PaymentStatus @default(PENDING)
  subtotal      Int
  shipping      Int
  total         Int

  customerName  String
  customerEmail String
  phone         String
  address       String
  city          String
  postalCode    String
  country       String        @default("Ukraine")

  userId String
  user   User @relation(fields: [userId], references: [id], onDelete: Cascade)

  items OrderItem[]

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([userId])
  @@index([status])
  @@index([createdAt])
}

model OrderItem {
  id        String @id @default(uuid())
  quantity  Int
  unitPrice Int
  total     Int

  orderId String
  order   Order @relation(fields: [orderId], references: [id], onDelete: Cascade)

  productId String
  product   Product @relation(fields: [productId], references: [id], onDelete: Restrict)

  createdAt DateTime @default(now())

  @@index([orderId])
  @@index([productId])
}

model Review {
  id      String @id @default(uuid())
  rating  Int
  title   String?
  comment String?

  userId String
  user   User @relation(fields: [userId], references: [id], onDelete: Cascade)

  productId String
  product   Product @relation(fields: [productId], references: [id], onDelete: Cascade)

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@unique([userId, productId])
  @@index([productId])
  @@index([rating])
}
```

### Entity Notes

#### User

Represents a registered customer or admin user.

Required fields:

- `id`: UUID primary key
- `name`: display name
- `email`: unique login identifier
- `passwordHash`: hashed password only, never return it from API responses
- `role`: `CUSTOMER` or `ADMIN`
- `createdAt`, `updatedAt`

#### Category

Represents board game categories from the current frontend:

- Strategy: `strategy`, Ukrainian label `Стратегічні`
- Family: `family`, Ukrainian label `Сімейні`
- Adventure: `adventure`, Ukrainian label `Пригодницькі`
- Party: `party`, Ukrainian label `Паті-ігри`

Required fields:

- `slug`: stable public identifier
- `name`: display label
- `description`
- `icon`: current values are `Crown`, `Users`, `Compass`, `Sparkles`

#### Product

Represents a board game in the catalog. The schema is based directly on the current `Product` interface in `mockData.ts`.

Required fields:

- `slug`: used for product detail routes
- `name`
- `categoryId`
- `price`: integer in UAH minor-free format, matching current frontend values like `1490`
- `rating`: average review rating
- `players`: display string, for example `2-5`
- `minPlayers`, `maxPlayers`: numeric filters and quiz scoring
- `playTime`: display string, for example `35-45 хв`
- `age`: display string, for example `7+`
- `difficulty`: enum value for backend filtering
- `difficultyLabel`: Ukrainian frontend label, for example `Легка`
- `theme`
- `image`
- `gallery`
- `shortDescription`
- `description`
- `featured`
- `supplements`
- `accessories`
- `publisher`
- `language`
- `textInGame`
- `inBoxDetailed`
- `sku`
- `barcode`
- `youtubeEmbedUrl`
- `stockQuantity`
- `isActive`

#### Order

Represents a user purchase/order. Current frontend order cards display order number, date, status, total amount, and game thumbnails.

Required fields:

- `orderNumber`: human-readable value like `2024-001`
- `status`: `PROCESSING`, `IN_TRANSIT`, `DELIVERED`, `CANCELLED`
- `paymentStatus`
- `subtotal`, `shipping`, `total`
- Shipping/contact fields from checkout UI:
  - `customerName`
  - `customerEmail`
  - `phone`
  - `address`
  - `city`
  - `postalCode`
  - `country`
- `userId`
- `items`

Status labels returned to frontend should map to Ukrainian:

- `PROCESSING` -> `Обробляється`
- `IN_TRANSIT` -> `В дорозі`
- `DELIVERED` -> `Доставлено`
- `CANCELLED` -> `Скасовано`

#### OrderItem

Represents a product snapshot in an order.

Required fields:

- `orderId`
- `productId`
- `quantity`
- `unitPrice`: product price at purchase time
- `total`: `quantity * unitPrice`

The API response should include product summary data for order cards:

- `id`
- `slug`
- `name`
- `image`
- `price`

#### Review

Represents product reviews and should support product rating aggregation.

Required fields:

- `userId`
- `productId`
- `rating`: integer from 1 to 5
- `title`: optional
- `comment`: optional

Rules:

- One review per user per product.
- Recalculate or aggregate product rating after review creation/update/deletion.

## 5. API Endpoints

All endpoints should return JSON. Protected routes require `Authorization: Bearer <accessToken>`.

### Auth

#### POST `/api/auth/register`

Creates a new user account.

Request:

```json
{
  "name": "Адміністратор",
  "email": "admin@gmail.com",
  "password": "admin123!",
  "confirmPassword": "admin123!"
}
```

Response:

```json
{
  "user": {
    "id": "uuid",
    "name": "Адміністратор",
    "email": "admin@gmail.com",
    "role": "CUSTOMER"
  },
  "accessToken": "jwt-token"
}
```

Requirements:

- Normalize email to lowercase.
- Reject duplicate emails with HTTP `409 Conflict`.
- Hash password before saving.
- Do not return `passwordHash`.

#### POST `/api/auth/login`

Authenticates an existing user.

Request:

```json
{
  "email": "admin@gmail.com",
  "password": "admin123!",
  "remember": true
}
```

Response:

```json
{
  "user": {
    "id": "uuid",
    "name": "Адміністратор",
    "email": "admin@gmail.com",
    "role": "CUSTOMER"
  },
  "accessToken": "jwt-token"
}
```

Requirements:

- Return HTTP `401 Unauthorized` for invalid credentials.
- `remember` can be used to control token expiration if refresh tokens are implemented.

#### GET `/api/auth/me`

Returns the current authenticated user.

Response:

```json
{
  "id": "uuid",
  "name": "Адміністратор",
  "email": "admin@gmail.com",
  "role": "CUSTOMER"
}
```

Requirements:

- Protected route.
- Return HTTP `401 Unauthorized` if token is missing or invalid.

### Products

#### GET `/api/products`

Returns paginated product list with filtering and sorting.

Query parameters:

- `category`: category slug, for example `strategy`
- `difficulty`: `EASY`, `MEDIUM`, `HARD`
- `difficultyLabel`: optional Ukrainian label if frontend keeps using labels directly
- `players`: numeric desired player count, for example `2`, `4`, or `5`
- `featured`: boolean
- `search`: text search by name, description, theme, publisher, SKU
- `minPrice`: integer
- `maxPrice`: integer
- `sort`: `recommended`, `price_asc`, `price_desc`, `rating_desc`, `newest`
- `page`: number, default `1`
- `limit`: number, default `12`

Example:

`GET /api/products?category=family&players=4&difficulty=EASY&sort=rating_desc&page=1&limit=12`

Response:

```json
{
  "items": [
    {
      "id": "uuid",
      "slug": "carcassonne",
      "name": "Каркассон",
      "category": {
        "id": "uuid",
        "slug": "family",
        "name": "Сімейні"
      },
      "price": 1490,
      "rating": 4.9,
      "players": "2-5",
      "minPlayers": 2,
      "maxPlayers": 5,
      "playTime": "35-45 хв",
      "age": "7+",
      "difficulty": "EASY",
      "difficultyLabel": "Легка",
      "theme": "Середньовіччя",
      "image": "https://...",
      "shortDescription": "Класична сімейна стратегія...",
      "featured": true,
      "sku": "BG-CAR-UA-001"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 12,
    "total": 1,
    "totalPages": 1
  }
}
```

Sorting behavior:

- `recommended`: featured products first, then rating descending.
- `price_asc`: price ascending.
- `price_desc`: price descending.
- `rating_desc`: rating descending.
- `newest`: created date descending.

#### GET `/api/products/:id`

Returns a product by UUID.

Response should include all product fields, category object, review summary, and related products.

#### GET `/api/products/slug/:slug`

Recommended for the current Next.js product detail route because the frontend uses product slugs.

Example:

`GET /api/products/slug/carcassonne`

Response:

```json
{
  "id": "uuid",
  "slug": "carcassonne",
  "name": "Каркассон",
  "category": {
    "id": "uuid",
    "slug": "family",
    "name": "Сімейні",
    "description": "Зрозумілі правила...",
    "icon": "Users"
  },
  "price": 1490,
  "rating": 4.9,
  "players": "2-5",
  "minPlayers": 2,
  "maxPlayers": 5,
  "playTime": "35-45 хв",
  "age": "7+",
  "difficulty": "EASY",
  "difficultyLabel": "Легка",
  "theme": "Середньовіччя",
  "image": "https://...",
  "gallery": ["https://..."],
  "shortDescription": "Класична сімейна стратегія...",
  "description": "Full product description",
  "featured": true,
  "supplements": ["Річка"],
  "accessories": ["Протектори 45x68 мм"],
  "publisher": "Feelindigo",
  "language": "Українська",
  "textInGame": "Немає тексту на компонентах",
  "inBoxDetailed": ["72 тайли місцевості"],
  "sku": "BG-CAR-UA-001",
  "barcode": "4820220560014",
  "youtubeEmbedUrl": "https://www.youtube.com/embed/zI6rCk6bWLA",
  "stockQuantity": 10,
  "relatedProducts": []
}
```

### Categories

#### GET `/api/categories`

Returns all categories.

Response:

```json
[
  {
    "id": "uuid",
    "slug": "strategy",
    "name": "Стратегічні",
    "description": "Ігри з довгостроковим плануванням...",
    "icon": "Crown",
    "productCount": 2
  }
]
```

Requirements:

- Sort by a stable display order if needed.
- Include `productCount` for catalog UI if useful.

### Orders

#### POST `/api/orders`

Creates an order for the authenticated user.

Request:

```json
{
  "customerName": "Олена Коваль",
  "customerEmail": "olena@example.com",
  "phone": "+380671234567",
  "address": "вул. Хрещатик, 22",
  "city": "Київ",
  "postalCode": "01001",
  "country": "Україна",
  "items": [
    {
      "productId": "uuid",
      "quantity": 1
    }
  ]
}
```

Response:

```json
{
  "id": "uuid",
  "orderNumber": "2024-001",
  "status": "PROCESSING",
  "statusLabel": "Обробляється",
  "paymentStatus": "PENDING",
  "subtotal": 1490,
  "shipping": 120,
  "total": 1610,
  "items": [
    {
      "id": "uuid",
      "quantity": 1,
      "unitPrice": 1490,
      "total": 1490,
      "product": {
        "id": "uuid",
        "slug": "carcassonne",
        "name": "Каркассон",
        "image": "https://..."
      }
    }
  ],
  "createdAt": "2024-03-12T10:00:00.000Z"
}
```

Requirements:

- Protected route.
- Validate that all products exist and are active.
- Validate stock availability if stock tracking is enabled.
- Calculate prices server-side from product records, never trust client totals.
- Current frontend shipping rule: shipping is free when subtotal is above `3000`, otherwise `120`.
- Generate `orderNumber` in a stable human-readable format, for example `YYYY-001`.

#### GET `/api/orders/my`

Returns the authenticated user's orders.

Query parameters:

- `page`
- `limit`
- `status`

Response:

```json
{
  "items": [
    {
      "id": "uuid",
      "orderNumber": "2024-001",
      "status": "DELIVERED",
      "statusLabel": "Доставлено",
      "total": 3480,
      "createdAt": "2024-03-12T10:00:00.000Z",
      "items": [
        {
          "id": "uuid",
          "quantity": 1,
          "product": {
            "id": "uuid",
            "slug": "carcassonne",
            "name": "Каркассон",
            "image": "https://..."
          }
        }
      ]
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1
  }
}
```

Requirements:

- Protected route.
- Users can only see their own orders.
- Admin-only endpoints can be added later for order management.

### Reviews

Reviews are not yet implemented in the current frontend UI, but the `Review` entity is required for product ratings.

#### POST `/api/products/:productId/reviews`

Creates or updates the authenticated user's review for a product.

Request:

```json
{
  "rating": 5,
  "title": "Great family game",
  "comment": "Easy to explain and very replayable."
}
```

Requirements:

- Protected route.
- One review per user per product.
- Rating must be between 1 and 5.

#### GET `/api/products/:productId/reviews`

Returns paginated reviews for a product.

### AI Quiz

#### POST `/api/ai-quiz/recommendations`

Processes quiz answers and returns recommended products.

Request:

```json
{
  "players": "3-4 гравці",
  "difficulty": "Середня",
  "theme": "Природа",
  "vibe": "Спокійна",
  "limit": 3
}
```

Response:

```json
{
  "recommendations": [
    {
      "product": {
        "id": "uuid",
        "slug": "wingspan",
        "name": "Крила",
        "price": 2490,
        "rating": 4.9,
        "image": "https://...",
        "difficulty": "MEDIUM",
        "difficultyLabel": "Середня"
      },
      "score": 8,
      "matchedReasons": [
        "Matches selected player count",
        "Matches selected difficulty",
        "Matches selected theme"
      ]
    }
  ]
}
```

Requirements:

- Public endpoint.
- Implement the same scoring logic currently used on the frontend.
- Default `limit` should be `3`.
- Maximum `limit` should be `10`.
- Use product rating as tie-breaker.

## 6. Data Validation Requirements

Use NestJS DTO classes with `class-validator` and `class-transformer`. Enable global validation pipe:

```ts
app.useGlobalPipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
);
```

### Auth DTOs

```ts
export class RegisterDto {
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  name: string;

  @IsEmail()
  @MaxLength(120)
  email: string;

  @IsString()
  @MinLength(8)
  @MaxLength(72)
  password: string;

  @IsString()
  @MinLength(8)
  @MaxLength(72)
  confirmPassword: string;
}

export class LoginDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(1)
  password: string;

  @IsOptional()
  @IsBoolean()
  remember?: boolean;
}
```

Additional rule:

- `confirmPassword` must match `password`. Implement this with a custom validator or service-level validation.

### Product Query DTO

```ts
export class GetProductsQueryDto {
  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsEnum(ProductDifficulty)
  difficulty?: ProductDifficulty;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  players?: number;

  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  featured?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  search?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  minPrice?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  maxPrice?: number;

  @IsOptional()
  @IsIn(["recommended", "price_asc", "price_desc", "rating_desc", "newest"])
  sort?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit?: number = 12;
}
```

### Create Order DTO

```ts
export class CreateOrderItemDto {
  @IsUUID()
  productId: string;

  @IsInt()
  @Min(1)
  @Max(99)
  quantity: number;
}

export class CreateOrderDto {
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  customerName: string;

  @IsEmail()
  customerEmail: string;

  @IsString()
  @MinLength(7)
  @MaxLength(32)
  phone: string;

  @IsString()
  @MinLength(5)
  @MaxLength(200)
  address: string;

  @IsString()
  @MinLength(2)
  @MaxLength(80)
  city: string;

  @IsString()
  @MinLength(3)
  @MaxLength(16)
  postalCode: string;

  @IsString()
  @MinLength(2)
  @MaxLength(80)
  country: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items: CreateOrderItemDto[];
}
```

### AI Quiz DTO

```ts
export class AiQuizRecommendationsDto {
  @IsIn(["Соло або удвох", "3-4 гравці", "Велика компанія"])
  players: string;

  @IsIn(["Легка", "Середня", "Висока"])
  difficulty: string;

  @IsString()
  @MaxLength(80)
  theme: string;

  @IsIn(["Спокійна", "Змагальна", "Сюжетна"])
  vibe: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(10)
  limit?: number = 3;
}
```

### Review DTO

```ts
export class CreateReviewDto {
  @IsInt()
  @Min(1)
  @Max(5)
  rating: number;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  title?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  comment?: string;
}
```

## 7. Response Mapping Requirements

Backend enum values should be stable and English-like for code, while API responses should include display labels for the Ukrainian frontend.

Recommended mappings:

```ts
const difficultyLabels = {
  EASY: "Легка",
  MEDIUM: "Середня",
  HARD: "Висока",
};

const orderStatusLabels = {
  PROCESSING: "Обробляється",
  IN_TRANSIT: "В дорозі",
  DELIVERED: "Доставлено",
  CANCELLED: "Скасовано",
};
```

Product responses should include both:

- `difficulty`: `EASY`
- `difficultyLabel`: `Легка`

Order responses should include both:

- `status`: `PROCESSING`
- `statusLabel`: `Обробляється`

## 8. Security Requirements

- Never store plain-text passwords.
- Never return `passwordHash` in API responses.
- Protect `/auth/me`, `/orders`, and review creation/update routes with JWT auth guards.
- Validate and sanitize all inputs using DTOs.
- Use server-side price calculation for orders.
- Do not trust frontend totals, shipping, product price, or user id.
- Use proper HTTP errors:
  - `400 Bad Request` for validation errors
  - `401 Unauthorized` for missing/invalid auth
  - `403 Forbidden` for authenticated but not allowed
  - `404 Not Found` for missing resources
  - `409 Conflict` for duplicates

## 9. Seed Data Requirements

Seed the database with the current frontend mock data:

- Categories:
  - `strategy`
  - `family`
  - `adventure`
  - `party`
- Products:
  - `carcassonne`
  - `catan`
  - `ticket-to-ride-europe`
  - `dixit`
  - `wingspan`
  - `mysterium`
- Demo user:
  - email: `admin@gmail.com`
  - password: `admin123!`
  - name: `Адміністратор`
  - role: `ADMIN` or `CUSTOMER`, depending on whether admin screens will be implemented

Use real image URLs or uploaded asset URLs instead of current generated SVG data URLs when moving to production.

## 10. Suggested NestJS Module Structure

```txt
src/
  auth/
    auth.controller.ts
    auth.service.ts
    dto/
    guards/
    strategies/
  users/
    users.service.ts
    users.repository.ts
  products/
    products.controller.ts
    products.service.ts
    dto/
  categories/
    categories.controller.ts
    categories.service.ts
  orders/
    orders.controller.ts
    orders.service.ts
    dto/
  reviews/
    reviews.controller.ts
    reviews.service.ts
    dto/
  ai-quiz/
    ai-quiz.controller.ts
    ai-quiz.service.ts
    dto/
  prisma/
    prisma.module.ts
    prisma.service.ts
  common/
    decorators/
    filters/
    interceptors/
```

## 11. Backend Acceptance Criteria

- The frontend can load categories from `/api/categories`.
- The frontend can load catalog products from `/api/products` with category, players, difficulty, and sorting filters.
- The frontend can load product detail pages by slug.
- Users can register, log in, and fetch `/api/auth/me`.
- Users can create orders from product IDs and quantities.
- Users can view only their own orders.
- The profile page can render order number, date, status label, total, and product thumbnails from API data.
- The AI quiz endpoint returns the same top recommendations as the current frontend logic for equivalent inputs.
- All request DTOs use `class-validator`.
- Prisma migrations can create the full database schema from scratch.
