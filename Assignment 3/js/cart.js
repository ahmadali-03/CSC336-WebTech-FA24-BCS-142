/* ============================================================
   SHOPPING CART STATE
   ============================================================
   The cart is a plain array stored in localStorage under "24s_cart".
   Each item looks like:
     { id, slug, brand, name, price, image, color, size, qty, selected, ... }
   ============================================================ */

const CART_KEY = "24s_cart";

// Load saved cart from localStorage (falls back to [] on any error)
function loadCart() {
  try {
    const saved = localStorage.getItem(CART_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    // Safety: if someone tampered with storage, don't crash later.
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Failed to parse cart from localStorage:", error.message);
    return [];
  }
}

// Active cart in memory (restored once when the page loads)
let cart = loadCart();

/* ============================================================
   PERSISTENCE
   ============================================================ */

// Save cart -> localStorage and refresh the header badge
function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
}

/* ============================================================
   PURE ARRAY HELPERS
   Used to derive totals from any item array without mutating it.
   ============================================================ */

// Sum of `qty` for all items in the array
function sumQty(items) {
  return items.reduce((total, item) => total + item.qty, 0);
}

// Sum of `price * qty` for all items in the array
function sumPrice(items) {
  return items.reduce((total, item) => total + item.price * item.qty, 0);
}

/* ============================================================
   CART MUTATIONS
   Every function returns a NEW array via spread/map/filter
   (no in-place mutation — this is the "immutable" style).
   ============================================================ */

// Add a product. If it already exists, bump its qty.
// New items default to selected: true so checkout works out-of-the-box.
function addToCart(product, quantity = 1) {
  const exists = cart.some((item) => item.id === product.id);

  cart = exists
    ? cart.map((item) =>
        item.id === product.id ? { ...item, qty: item.qty + quantity } : item,
      )
    : [...cart, { ...product, qty: quantity, selected: true }];

  saveCart();
}

// Flip the "selected for checkout" flag for one item
function toggleItemSelection(productId) {
  cart = cart.map((item) =>
    item.id === productId
      ? { ...item, selected: item.selected === false }
      : item,
  );
  saveCart();
}

// Remove a single item by id
function removeFromCart(productId) {
  cart = cart.filter((item) => item.id !== productId);
  saveCart();
}

// Remove only the checked items (used after a successful order)
function removeSelectedItems() {
  cart = cart.filter((item) => item.selected === false);
  saveCart();
}

// Change quantity of one item (clamped to a minimum of 1)
function updateItemQuantity(productId, newQty) {
  if (newQty < 1) return;
  cart = cart.map((item) =>
    item.id === productId ? { ...item, qty: newQty } : item,
  );
  saveCart();
}

// Empty the whole cart
function clearCart() {
  cart = [];
  saveCart();
}

/* ============================================================
   SELECTORS (derived values — pure, no side effects)
   ============================================================ */

// Items currently marked for checkout
function getSelectedItems() {
  return cart.filter((item) => item.selected !== false);
}

// Total number of selected units
function getSelectedCount() {
  return sumQty(getSelectedItems());
}

// Total price of selected items
function getSelectedTotal() {
  return sumPrice(getSelectedItems());
}

// Total units in the whole cart (used for the header badge)
function getCartCount() {
  return sumQty(cart);
}

// Total price of the whole cart
function getCartTotal() {
  return sumPrice(cart);
}

/* ============================================================
   UI SYNC
   ============================================================ */

// Update the small blue badge next to the header bag icon
function updateCartBadge() {
  const badge = document.querySelector("#cart-count");
  if (!badge) return;

  const count = getCartCount();
  badge.textContent = count;
  badge.classList.toggle("d-none", count === 0);
}

// Restore the badge as soon as the page is ready
document.addEventListener("DOMContentLoaded", updateCartBadge);
