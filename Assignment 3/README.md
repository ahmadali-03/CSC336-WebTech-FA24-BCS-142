# Assignment 3 — Interactive E-Commerce Site (24S)

An interactive, client-side luxury e-commerce storefront inspired by **24S** (`https://www.24s.com`), built as a continuation of Assignment 2 with dynamic data loading, persistent cart state, and regex-based checkout validation.

---

## Features

- **Dynamic Navigation & Product Catalog:** Loads all 11 navigation categories (`menu.json`) and 8 products across _New Arrivals_ and _Parisian Edit_ (`products.json`) using the Fetch API (`async`/`await`, `response.ok` checks, and `try`/`catch`).
- **Shareable Product Detail Pages:** Uses URL query parameters (`product.html?item=<slug>`) to display each product's details, clickable color swatches, dynamic size dropdown, and quantity selector — plus a friendly "Product not found" view for invalid slugs.
- **Persistent Shopping Cart (`localStorage`):** Saves cart state under the `24s_cart` key with immutable array updates (`map`, `filter`, `reduce`, and spread syntax) and syncs a live total-quantity badge in the header across all pages.
- **24S Shopping Bag & Selective Checkout:** Allows users to select specific items via checkboxes, adjust quantities (with `-` disabled at `1`), delete individual items, or clear the entire bag (`Remove all items`). Order summary totals reflect only checked items, and placing an order removes only the purchased items.
- **Checkout Form Validation:** Validates Full Name, Email, Pakistani Mobile Number (`03XX-XXXXXXX`), and Delivery Address using regular expressions with inline Bootstrap error feedback.
- **Responsive Design:** Includes a mobile-friendly collapsible navigation menu and search bar.

---

## Tech Stack

- **HTML5 & CSS3**
- **Bootstrap 5.3.2 & Bootstrap Icons 1.11.1**
- **Vanilla JavaScript (ES6+)** — Fetch API, `localStorage`, DOM manipulation, Event Delegation, Regex Validation

> _Note: This project is 100% frontend (no Node.js, Express, or database required)._

---

## Folder Structure

```text
Assignment 3/
├── index.html          # Homepage (hero, New Arrivals & Parisian Edit grids, banners, newsletter)
├── product.html        # Dynamic product detail page (?item=<slug>)
├── cart.html           # 24S shopping bag & collapsible checkout form
├── products.json       # Product catalog with colors, sizes, images, and descriptions
├── menu.json           # Navigation categories and dropdown columns
├── README.md           # Project documentation
├── css/
│   └── styles.css      # Full site styling, responsive rules, and utility classes
└── js/
    ├── menu.js         # Fetches menu.json and renders the navbar
    ├── cart.js         # Cart state, localStorage persistence, selectors, and badge sync
    ├── products.js     # Fetches products.json, renders grids/detail page, handles variants
    └── checkout.js     # Renders shopping bag, selection checkboxes, and regex checkout form
```

---

## How to Run

Because this project uses `fetch()` to load local JSON files, opening the HTML files directly via `file:///` will be blocked by browser CORS policies. Run it with a local server:

1. Open the `Assignment 3/` folder in **VS Code**.
2. Install the **Live Server** extension (if not already installed).
3. Right-click `index.html` and select **Open with Live Server**.
4. Your browser will open the site at `http://127.0.0.1:5500/index.html`.

---

## How to Use

1. **Browse:** Explore _New Arrivals_ and _Parisian Edit_ on the homepage, or click **Add to Cart** directly on a card to add the default color and size.
2. **Select Variants:** Click any product card to open `product.html?item=<slug>`, pick a color swatch, select a size, set a quantity, and click **Add to cart**.
3. **Manage Bag:** Click the bag icon in the header to go to `cart.html`, toggle checkboxes to choose which items to check out, adjust quantities, delete items, or click **Remove all items**.
4. **Checkout:** Click **Place order** to expand the checkout form, fill in valid details (e.g., phone format `0300-1234567`), and click **Confirm order** to see the confirmation banner.
