# Lab Final — 24S E-Commerce Storefront

A full-stack e-commerce web application built by migrating Assignment 2's static 24S storefront to a **Node.js + Express + MongoDB** backend with **EJS** templating, session-based shopping cart, and connect-flash messaging.

**Reference site:** [24S](https://www.24s.com/en-pk/women) — same reference site as Assignment 2.

---

## Student Information

- **Name:** [your full name]
- **Roll Number:** FA24-BCS-142
- **Course:** Web Technologies (CSC336)
- **Assignment:** Lab Final

### Personal Numbers (derived from roll number FA24-BCS-142)

| Variable | Formula               | Value    | Usage                               |
| -------- | --------------------- | -------- | ----------------------------------- |
| **N**    | last 2 digits of roll | **42**   | Base number                         |
| **P**    | (N mod 5) + 8         | **10**   | Products seeded into the database   |
| **Q**    | (N mod 5) + 3         | **5**    | Max quantity of one product in cart |
| **T**    | N × 100               | **4200** | Free shipping threshold (Rs.)       |

**Where these are used in the code:**

- **P = 10** — `seed.js` inserts exactly 10 products
- **Q = 5** — `config/constants.js` exports `Q`; used in `routes/cart.js` (max quantity validation) and `views/product.ejs` / `views/cart.ejs` (input `max` attribute)
- **T = 4200** — `config/constants.js` exports `T`; used in `routes/cart.js` (shipping calculation) and `views/product.ejs` (delivery info display)

---

## Tech Stack

- **Backend:** Node.js, Express.js
- **Database:** MongoDB with Mongoose ODM
- **Templating:** EJS (with shared `views/partials/header.ejs` and `views/partials/footer.ejs`)
- **Session:** `express-session` (cart stored server-side) + `connect-flash` (one-time messages)
- **Config:** `dotenv`
- **Frontend:** HTML5, CSS3, Bootstrap 5.3.2, Bootstrap Icons (from Assignment 2 — preserved exactly)

---

## Prerequisites

- **Node.js** (v18+ recommended)
- **MongoDB** — either a local instance running on `127.0.0.1:27017` or a MongoDB Atlas connection string

---

## How to Run

### 1. Install dependencies

```bash
cd final
npm install
```

### 2. Create `.env` file

Copy the template and fill in real values:

```bash
cp .env.example .env
```

Edit `final/.env`:

```env
MONGO_URI=mongodb://127.0.0.1:27017/24s_final
SESSION_SECRET=change_this_to_a_long_random_string
PORT=3000
```

> `.env` is listed in `.gitignore` — never commit real secrets. `.env.example` is committed as a safe template.

### 3. Seed the database

```bash
npm run seed
```

**Expected output:**

```
Connected to MongoDB
Seeded 10 products
```

The seed script is **safe to run multiple times** — it deletes all existing products first, then inserts 10 fresh ones (no duplicates ever).

### 4. Start the server

```bash
npm start
```

**Expected output:**

```
Connected to MongoDB
Server running at http://localhost:3000
```

Open **`http://localhost:3000`** in your browser.

---

## Routes

| Method | Path               | Description                                                            |
| ------ | ------------------ | ---------------------------------------------------------------------- |
| `GET`  | `/`                | Homepage — lists all products from the database in a loop              |
| `GET`  | `/products/:id`    | Product detail page (by MongoDB `_id`)                                 |
| `GET`  | `/cart`            | Cart page — items via one `$in` query, subtotal, shipping, grand total |
| `POST` | `/cart/add/:id`    | Add a product to session cart (checks stock + Q limit)                 |
| `POST` | `/cart/update/:id` | Update an item's quantity (0 or less removes the item)                 |
| `POST` | `/cart/remove/:id` | Remove one item from the cart                                          |
| `POST` | `/cart/clear`      | Empty the entire cart                                                  |

**Special pages:**

- `views/404.ejs` — rendered for invalid `ObjectId`, missing product, or any unmatched URL
- `views/500.ejs` — rendered by the error handler for unexpected server errors

---

## Folder Structure

```text
final/
├── app.js                    # Express entry point (EJS, static, session, flash, routes, error handlers)
├── middleware.js             # Custom middleware: requestLogger, localsMiddleware, notFoundHandler, errorHandler
├── seed.js                   # Seeds 10 products into MongoDB (safe to re-run)
├── package.json              # Dependencies + start/seed scripts
├── .env                      # Secrets (gitignored)
├── .env.example              # Template
├── .gitignore                # Ignores node_modules/, .env, logs
├── README.md                 # This file
│
├── config/
│   └── constants.js          # Q = 5, T = 4200 (personal numbers)
│
├── models/
│   └── Product.js            # Product schema (name, price, category, image, description, stock)
│
├── routes/
│   ├── index.js              # GET / — homepage
│   ├── products.js           # GET /products/:id — product detail
│   └── cart.js               # All cart routes (GET + POST add/update/remove/clear)
│
├── views/
│   ├── partials/
│   │   ├── header.ejs        # <!doctype>, <head>, top-bar, header, nav, flash messages
│   │   └── footer.ejs        # Footer + Bootstrap script
│   ├── index.ejs             # Homepage (loop products, banners, newsletter)
│   ├── product.ejs           # Product detail
│   ├── cart.ejs              # Cart page (items, summary, actions)
│   ├── 404.ejs               # Styled 404
│   └── 500.ejs               # Styled 500
│
└── public/
    └── css/
        └── styles.css        # All styles (Assignment 2 CSS + new cart/flash/badge/error rules)
```

---

## Files Changed or Added (from Assignment 2 baseline)

### Added

| File                        | Purpose                                                                     |
| --------------------------- | --------------------------------------------------------------------------- |
| `package.json`              | Dependencies + `start` / `seed` scripts                                     |
| `.env.example`              | Template for environment variables                                          |
| `.gitignore`                | Ignores `node_modules/`, `.env`, logs                                       |
| `app.js`                    | Express server, session/flash config, route mounts, DB connect, startup     |
| `middleware.js`             | All custom middleware in one file (logger, locals, 404, error handler)      |
| `seed.js`                   | Seeds exactly 10 products (deleteMany + insertMany)                         |
| `config/constants.js`       | Personal numbers Q = 5, T = 4200                                            |
| `models/Product.js`         | Product schema with name, price, category (enum), image, description, stock |
| `routes/index.js`           | Homepage route                                                              |
| `routes/products.js`        | Product detail route (with 404 handling for invalid/missing IDs)            |
| `routes/cart.js`            | All cart routes: GET /, POST /add, /update, /remove, /clear                 |
| `views/partials/header.ejs` | Shared header + nav + flash messages                                        |
| `views/partials/footer.ejs` | Shared footer + Bootstrap script                                            |
| `views/index.ejs`           | Homepage view (EJS loop over products)                                      |
| `views/product.ejs`         | Product detail view (dynamic, escaped output)                               |
| `views/cart.ejs`            | Cart page view                                                              |
| `views/404.ejs`             | Styled 404 page                                                             |
| `views/500.ejs`             | Styled 500 page                                                             |

### Modified

| File                    | Change                                                                                                                                                    |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `public/css/styles.css` | Assignment 2 styles preserved + new rules appended for: flash messages, cart badge, add-to-cart card button, cart page, 404/500 error pages, stock status |

### Preserved from Assignment 2 (baseline commit `"final: baseline copy"`)

- Overall layout, colors, fonts
- Header design (top bar, logo, search, icons, nav dropdowns)
- Footer design
- Hero section, gift banner, afterwork section, Isabel Marant banner
- Newsletter + app box
- Product card layout and hover image-swap effect
- Bootstrap 5.3.2 + Bootstrap Icons 1.11.1 from CDN

---

## Key Features Implemented

### Task 1 — Express server + EJS views

- Express on `PORT` env var (default 3000)
- Static files served from `public/`
- Header + footer extracted into `views/partials/` — included by every page, not copy-pasted
- `GET /` and `GET /products/:id` render EJS views

### Task 2 — Mongoose model + seed

- `Product` schema: name (trim), price (min 0), category (enum with 4 categories), image, description, stock (min 0, default 10), timestamps
- `seed.js` deletes all products first, then inserts exactly **10 products** (safe to re-run)
- Prints `"Connected to MongoDB"` on success; exits with error on failure

### Task 3 — Products from database

- Homepage reads with `Product.find()` and loops in EJS — no hardcoded product cards
- Empty collection shows `"No products available"`
- Product page loads by `findById`, shows name, price (2 decimals), category, description, stock status (`In stock` / `Out of stock`)
- Invalid IDs (e.g. `/products/abc`) or missing products show styled 404 — no crash, no raw MongoDB error
- Catch-all 404 handler + 4-argument error handler (registered last) — logs on server, shows generic 500 page

### Task 4 — Sessions + Add to Cart

- `express-session` with secret from `.env`, cookie `httpOnly`, `SameSite=Lax`, 1-hour expiry
- `connect-flash` for one-time messages
- Every "Add to Cart" button is an HTML form posting to `POST /cart/add/:id`
- Product page includes quantity input
- Route checks product exists and is in stock
- Enforces quantity limit: **min(Q=5, stock)**
- Cart stored in `req.session.cart` as `[{ productId, qty }]`
- Flash message: `"<product name> added to cart"`
- Post/Redirect/Get pattern on every POST

### Task 5 — Cart page

- `GET /cart` loads cart products in **ONE query** using `Product.find({ _id: { $in: ids } })`
- Per item: image, name, price, quantity, line total
- Summary: subtotal, shipping (Rs. 200 or **"Free"** when subtotal ≥ T = 4200), grand total
- Shows `"Add Rs. X more for free shipping"` when subtotal < T
- Empty cart shows `"Your cart is empty"` with link back to shop
- All calculations use server-side `reduce` / array methods

### Task 6 — Update + Remove

- Each row has quantity input + "Update" button (`POST /cart/update/:id`)
- "Remove" button per row (`POST /cart/remove/:id`)
- "Clear cart" button (`POST /cart/clear`)
- Update enforces same limits (Q and stock)
- Quantity 0 or less removes the item
- Deleted products handled gracefully: dropped from cart + flash message `"Some items were removed — product no longer available"`

### Task 7 — Custom middleware

- **`requestLogger`** — logs method, URL, status code, duration (in ms) — custom, not `morgan`
- **`localsMiddleware`** — sets `res.locals.cartCount` (total quantity) and `res.locals.success` / `res.locals.error` (flash arrays) so header partial can show cart count badge + flash messages on every page
- Both registered **before** route mounts

### Security

- All user-supplied text and DB values rendered with escaped `<%= %>` (never `<%- %>` except for `include`)
- Secrets kept out of git — `.env` in `.gitignore`, `.env.example` committed as template
- `mongoose.Types.ObjectId.isValid()` check before queries — 404 for invalid IDs instead of CastError crash

---

## Testing Checklist

| Test                                                       | Expected Result                                                                       |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `npm run seed`                                             | Prints "Connected to MongoDB" + "Seeded 10 products"                                  |
| `npm start`                                                | Prints "Connected to MongoDB" + "Server running at http://localhost:3000"             |
| `GET /`                                                    | 10 product cards from DB, layout identical to Assignment 2                            |
| Empty DB → `GET /`                                         | "No products available"                                                               |
| `GET /products/<valid_id>`                                 | Product details + stock status                                                        |
| `GET /products/abc`                                        | Styled 404 page                                                                       |
| `GET /products/000000000000000000000000`                   | Styled 404 page                                                                       |
| `GET /random/path`                                         | Styled 404 page                                                                       |
| Add to cart (card button)                                  | Green flash "…added to cart", cart badge shows 1                                      |
| Add to cart 5 times same product                           | Works — badge shows 5 (Q=5)                                                           |
| Add to cart 6th time                                       | Red flash "Cannot add more — maximum quantity is 5"                                   |
| Add to cart "Leather card holder" 4 times (stock=3)        | 4th attempt rejected: "Cannot add more — maximum quantity is 3"                       |
| Add to cart "The Classic coat" (stock=0)                   | Flash "…is out of stock"                                                              |
| `GET /cart` with items                                     | Items listed, subtotal/shipping/total correct                                         |
| Subtotal < Rs. 4200                                        | Shipping = Rs. 200, "Add Rs. X more for free shipping" shown                          |
| Subtotal ≥ Rs. 4200                                        | Shipping = "Free", no "Add Rs." message                                               |
| Update qty to 0                                            | Item removed, flash "Item removed from cart"                                          |
| Update qty to 10 (above Q)                                 | Rejected, flash "Cannot set quantity above 5"                                         |
| Remove button                                              | Item gone, flash "Item removed from cart"                                             |
| Clear cart                                                 | Cart empty, flash "Cart cleared"                                                      |
| Delete a product in Compass while in cart → reload `/cart` | Item dropped from cart, flash "Some items were removed — product no longer available" |
| Terminal logs                                              | `GET / 200 XXms` format for every request                                             |
| Browser dev tools                                          | Zero console errors on any page                                                       |

---

## Live Check Preparation

The examiner will:

1. **Change a product's price directly in MongoDB Compass** → reload page → price changes
2. **Point to one route or middleware** → explain how a request flows through it
3. **Make one small change by hand in under 5 minutes** (AI closed) — e.g. change Q or T in `config/constants.js`, add a field to `Product` schema, change middleware order

**Key files to know:**

- `app.js` — the request lifecycle (middleware order matters)
- `middleware.js` — the 4 custom middleware
- `routes/cart.js` — the Q/T limit enforcement
- `config/constants.js` — where Q and T are defined (change these to change limits everywhere)

---

## AI Tools Used

- [list the AI tools you used — e.g. Claude, ChatGPT, GitHub Copilot, etc.]

---

## Submission Files

- **Repository:** `final/` folder at the root of the semester repo
- **PDF report:** `final/FA24-BCS-142-final.pdf` (screenshots + code appendix)
- **Commit history:** 6+ commits with meaningful per-task messages

---

## Course Deliverables

This project is submitted for the **Web Technologies (CSC336) Lab Final** at COMSATS University Islamabad, Lahore Campus.

It extends **Assignment 2** (a static 24S storefront) by introducing:

- Express.js server with EJS server-side rendering
- MongoDB + Mongoose persistence
- Session-based shopping cart (no client-side storage)
- Flash message system (connect-flash)
- Custom middleware chain (logger + locals + 404 + error handler)
- Server-side quantity limits and shipping thresholds driven by personal numbers
