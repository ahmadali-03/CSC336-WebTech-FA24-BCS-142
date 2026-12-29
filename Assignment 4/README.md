# Assignment 4 — 24S E-Commerce Storefront (Full-Stack Capstone)

**Same reference site as Assignment 2:** [24S](https://www.24s.com/en-pk/women)

A full-stack e-commerce web application built by migrating the static Assignment 3 storefront to a real **Node.js + Express + MongoDB** backend with **EJS** server-side templating, RESTful APIs, **bcrypt** password hashing, **JWT-based authentication**, per-user persisted shopping carts, and a user **Favorites (Wishlist)** page.

---

## Tech Stack

- **Backend:** Node.js (`>= 20.19.0`), Express.js
- **Database:** MongoDB (Local or MongoDB Atlas) with Mongoose ODM
- **Templating:** EJS (with shared `header.ejs` and `footer.ejs` layouts)
- **Authentication:** `bcryptjs` (password hashing) + `jsonwebtoken` (JWT Bearer tokens)
- **Frontend:** HTML5, CSS3, Bootstrap 5.3.2, Bootstrap Icons, Vanilla ES6+ JavaScript (`fetch` API + guest `localStorage` fallback)

---

## Prerequisites

- **Node.js:** `v20.19.0` or higher (`engines` specified in `server/package.json`)
- **MongoDB:** A running local MongoDB instance **or** a MongoDB Atlas connection string

---

## Folder Structure

```text
assignment-4/
├── server/
│   ├── server.js              # Express entry point (.env guard, middleware, routes, error handler)
│   ├── .env                   # Environment variables (PORT, MONGO_URI, JWT_SECRET) — do not commit
│   ├── .env.example           # Placeholder template for environment variables
│   ├── package.json           # Dependencies, engines (>=20.19.0), and scripts (start, dev, seed)
│   ├── seed.js                # Seeds the 8 products into MongoDB
│   ├── config/
│   │   └── db.js              # Mongoose database connection helper
│   ├── models/
│   │   ├── Product.js         # Product schema (slug, brand, price, colors, sizes, images)
│   │   ├── User.js            # User schema (name, unique email, passwordHash, cart[], favorites[])
│   │   └── Order.js           # Order schema (user ref, item snapshots, server-calculated total, shippingInfo)
│   ├── middleware/
│   │   ├── logger.js          # Custom request logger (method, URL, status code, duration)
│   │   └── auth.js            # JWT verification middleware (returns 401 if missing/invalid)
│   └── routes/
│       ├── pages.js           # EJS page routes (/, /product/:slug, /cart, /favorites, /login, /register)
│       ├── products.js        # REST API: GET /api/products, GET /api/products/:id
│       ├── auth.js            # REST API: POST /api/auth/register, POST /api/auth/login
│       ├── cart.js            # REST API: GET/PUT/DELETE /api/cart (protected)
│       ├── favorites.js       # REST API: GET /api/favorites, POST /api/favorites/toggle (protected)
│       └── orders.js          # REST API: POST /api/orders (protected)
├── views/
│   ├── layouts/
│   │   ├── header.ejs         # Fixed transparent-to-white header, dual-layer 24S·com logo, navbar, heart link
│   │   └── footer.ejs         # Shared footer + Bootstrap & page script tags
│   ├── index.ejs              # Homepage (looping hero video, New Arrivals, Parisian Edit, banners)
│   ├── product.ejs            # Dynamic product detail page (/product/:slug)
│   ├── cart.ejs               # Shopping bag & checkout form
│   ├── favorites.ejs          # User favorites / wishlist page (/favorites)
│   ├── login.ejs              # User login page
│   └── register.ejs           # User registration page
├── public/
│   ├── css/
│   │   └── styles.css         # Storefront stylesheet (header states, logo, hero video, cards, bag, toast)
│   ├── js/
│   │   ├── auth.js            # JWT session management, header UI, login/register, guest cart merge
│   │   ├── cart.js            # Per-user MongoDB cart + guest localStorage fallback + toast notifications
│   │   ├── products.js        # Fetches products from /api/products, renders grids/details, heart toggle
│   │   ├── favorites.js       # Renders /favorites page, remove & add-to-cart actions
│   │   └── checkout.js        # Cart rendering, regex validation & POST /api/orders
│   ├── videos/                # Optional local hero.mp4 (falls back to MDN sample MP4 if absent)
│   └── menu.json              # Navigation categories injected server-side into header.ejs
└── README.md
```

---

## Database Expected

This project uses MongoDB (local MongoDB or MongoDB Atlas). Mongoose automatically uses the `24s_store` database and three collections:

- **`products`** — Catalog items seeded via `npm run seed`
- **`users`** — Registered user accounts containing:
  - `passwordHash` (salted `bcryptjs` hash, never plain text)
  - `cart` (array of `Product` ObjectId references + `color`, `size`, `qty`, `selected`)
  - `favorites` (array of `Product` ObjectId references)
- **`orders`** — Placed orders linked to the authenticated user's `_id`, storing full item snapshots (`productId`, `slug`, `brand`, `name`, `price`, `color`, `size`, `qty`, `image`) so historical orders remain accurate even if catalog prices change later

---

## How to Run Locally

### 1. Install dependencies

```bash
cd assignment-4/server
npm install
```

### 2. Seed the database (run once)

```bash
npm run seed
```

Expected output:

```text
MongoDB Connected: 127.0.0.1
Seeded 8 products into MongoDB.
```

### 3. Start the server

```bash
npm run dev
```

_(Or use `npm start` for standard execution without `nodemon`.)_

Open `http://localhost:5000` in your browser.

> **ℹ️ Note:** `server.js` validates required `.env` variables on startup and refuses to run if any are missing (`MONGO_URI`, `JWT_SECRET`). Refer to `.env.example` for the expected variable names.

---

## REST API Endpoints

| Method   | Endpoint                | Auth Required    | Description                                                                                | Status Codes                      |
| :------- | :---------------------- | :--------------- | :----------------------------------------------------------------------------------------- | :-------------------------------- |
| `GET`    | `/api/products`         | No               | List all products (supports `?category=new-arrivals`)                                      | `200`, `500`                      |
| `GET`    | `/api/products/:id`     | No               | Get a single product by MongoDB `_id` or URL slug                                          | `200`, `404`, `500`               |
| `POST`   | `/api/auth/register`    | No               | Register a new user with hashed password & issue JWT                                       | `201`, `400`, `500`               |
| `POST`   | `/api/auth/login`       | No               | Verify credentials & return signed JWT token                                               | `200`, `400`, `401`, `500`        |
| `GET`    | `/api/cart`             | Yes (Bearer JWT) | Fetch the logged-in user's populated cart (`no-store`)                                     | `200`, `401`, `404`, `500`        |
| `PUT`    | `/api/cart`             | Yes (Bearer JWT) | Save/update the user's cart (ObjectId validation + existence check)                        | `200`, `400`, `401`, `404`, `500` |
| `DELETE` | `/api/cart`             | Yes (Bearer JWT) | Clear the logged-in user's cart                                                            | `200`, `401`, `500`               |
| `GET`    | `/api/favorites`        | Yes (Bearer JWT) | Fetch the logged-in user's favorite IDs & populated products                               | `200`, `401`, `404`, `500`        |
| `POST`   | `/api/favorites/toggle` | Yes (Bearer JWT) | Add or remove a product ObjectId in `user.favorites`                                       | `200`, `400`, `401`, `404`, `500` |
| `POST`   | `/api/orders`           | Yes (Bearer JWT) | Verify products & DB prices server-side, create order, remove purchased variants from cart | `201`, `400`, `401`, `500`        |

_Protected routes require the header:_ `Authorization: Bearer <token>`

---

## Key Features Implemented

### Server & Middleware

- **Clean URLs & Shared Layouts** — EJS views share `layouts/header.ejs` (fixed transparent-to-white header, dual-layer `24S·com` logo, server-rendered navbar from `menu.json`) and `layouts/footer.ejs`. Clean routes include `/product/:slug`, `/cart`, `/favorites`, `/login`, and `/register`.
- **Custom Middleware:**
  - `requestLogger` — logs HTTP method, URL, status code, and response time before body parsing.
  - `requireAuth` — validates the `Authorization: Bearer <token>` JWT header on protected routes.
- **Global Error Handling** — JSON 4-argument error handler + 404 catch-all for unknown `/api/*` endpoints (never Express's default HTML error page).
- **Startup Validation** — `.env` guard fails fast if `MONGO_URI` or `JWT_SECRET` is missing.

### Authentication & Security

- **`bcryptjs` password hashing** — salted + cost factor 10; stored as `passwordHash`, never plaintext.
- **JWT Bearer tokens** — 7-day expiry, signed with `JWT_SECRET`.
- **Strict regex validation on both frontend and backend** — name, email, password, Pakistani phone (`03XX-XXXXXXX`), address.
- **Email normalization** — lowercase + trim on register **AND** login.
- **Generic auth errors** — `"Invalid email or password"` for both wrong-email and wrong-password (prevents user enumeration).
- **Session persistence** — token + user stored in `localStorage` on the client.

### Cart & Orders (Per-User Data Model)

- **Per-User MongoDB Cart & Guest Merge** — logged-in users store only `Product` ObjectId references (+ `color`, `size`, `qty`, `selected`) in `User.cart`, populated on read. Logged-out guests use `localStorage`, and `mergeGuestCartIntoAccount()` automatically merges guest items into the user's DB cart upon login.
- **Variant-Aware Deduplication** — cart items are keyed by `id|color|size` so different colors/sizes remain separate entries.
- **Server-Side Price Recalculation** — `POST /api/orders` fetches real prices from MongoDB and ignores client-submitted prices.
- **Order Snapshots** — `Order.items` stores full product data at purchase time, so historical orders remain accurate even if catalog prices change.
- **Variant-Aware Cart Cleanup** — placing an order removes only the ordered variants from the user's cart.

### Frontend & UX

- **Favorites (Wishlist) Page** — dedicated `/favorites` route linked from the header heart icon. Handles logged-out prompt, empty state, and populated product grid with Remove and Add to Cart controls.
- **Toast Notifications** — `showToast()` gives instant feedback for cart, favorite, and error events.
- **Event Delegation** — single listeners for dynamically-rendered product cards and cart buttons.
- **Declarative Form Validation** — `CHECKOUT_FIELDS` array + single loop for checkout validation.
- **Animated Header** — transparent over hero → solid white on scroll or hover; `.header-solid` on inner pages.
- **Dual-Layer Logo** — `24S` watermark that fades on scroll.
- **Responsive Design** — Bootstrap 5 grid, mobile-friendly collapsible nav, mobile-visible search.

### Input Validation & Error Handling

- `mongoose.Types.ObjectId.isValid()` and `Product.exists()` checks return `400` instead of `500` for invalid or missing IDs.
- **Client-side + server-side regex validation** — frontend gives instant UX feedback; backend enforces the real rules (frontend can be bypassed).
- **Graceful fallbacks** — invalid JSON in `localStorage` returns `null`; failed API calls degrade gracefully instead of crashing.
