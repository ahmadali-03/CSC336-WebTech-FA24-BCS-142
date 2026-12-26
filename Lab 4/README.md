# Lab 4 — Your First API Endpoint

**Course:** Web Technologies  
**Student:** Ahmad Ali Khan (`FA24-BCS-142`)  
**Difficulty:** Medium–Hard · **Covers:** Lectures 16–19, 22

## Overview

A minimal Node.js and Express server exposing a single JSON API endpoint (`GET /api/products`) paired with a plain HTML and JavaScript frontend that fetches the endpoint and renders the product list dynamically.

## Folder Structure

```text
lab-4/
├── server.js
├── package.json
├── .gitignore
└── public/
    ├── index.html
    └── app.js
```

## API Endpoint

- **`GET /api/products`**
  - Returns a hardcoded JSON array of 6 products (`id`, `name`, `category`, `price`) with HTTP status **`200 OK`**.

## How to Run

1. Open a terminal inside the `lab-4/` folder.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the server:
   ```bash
   node server.js
   ```
4. Open in your browser:
   - **Frontend Page:** `http://localhost:3000`
   - **Raw JSON API:** `http://localhost:3000/api/products`

## Quick Test Steps

1. **Verify the API Response (`200 OK`):**
   - Open `http://localhost:3000/api/products` in your browser (or Postman).
   - Confirm the raw JSON array of 6 products is returned.
   - To verify the status code in Chrome/Edge, press `F12` → **Network** tab → check **Disable cache** → refresh the page (`F5`) → confirm `products` shows **`200`**.
2. **Verify the Frontend Page:**
   - Open `http://localhost:3000` in your browser.
   - Confirm it displays **`Showing 6 products:`** and renders all 6 product names, categories, and prices.

## Notes

- `node_modules/` is excluded from Git using `.gitignore`.
