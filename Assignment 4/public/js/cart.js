/* ============================================================
   SHOPPING CART
   - Logged in: syncs with /api/cart (MongoDB)
   - Logged out: persists to localStorage under GUEST_CART_KEY
   - All mutations use immutable array updates
   - Toast notifications for user feedback
   ============================================================ */

let cart = [];
let toastTimer = null;

// Reads the guest localStorage cart (safe against corrupt JSON)
const readGuestCart = () => {
  try {
    const data = JSON.parse(localStorage.getItem(GUEST_CART_KEY) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
};

// Shared fetch helper for /api/cart (attaches auth token, disables cache,
// sets keepalive so a pending save can complete during page navigation)
async function cartRequest(method, body) {
  const token = getToken();
  if (!token) return null;
  return fetch("/api/cart", {
    method,
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body && { "Content-Type": "application/json" }),
    },
    ...(body && { body: JSON.stringify(body) }),
    keepalive: true,
  });
}

// Top-of-screen toast. Creates the element lazily on first use.
function showToast(message, type = "success") {
  let toast = document.getElementById("cart-toast");
  if (!toast) {
    toast = Object.assign(document.createElement("div"), { id: "cart-toast" });
    toast.setAttribute("role", "status");
    document.body.appendChild(toast);
  }
  const icon = type === "error" ? "bi-exclamation-circle" : "bi-check-circle";
  toast.className = `cart-toast cart-toast-${type}`;
  toast.innerHTML = `<i class="bi ${icon}"></i><span>${message}</span>`;

  // Double-rAF ensures the class change actually triggers the CSS transition
  requestAnimationFrame(() => toast.classList.add("show"));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2500);
}

// Pull the latest cart state (DB if logged in, localStorage otherwise)
async function syncCartFromServer() {
  if (!getToken()) {
    cart = readGuestCart();
  } else {
    try {
      const res = await cartRequest("GET");
      cart = res?.ok ? (await res.json()).cart || [] : readGuestCart();
    } catch (err) {
      console.error("Cart load error:", err.message);
    }
  }
  updateCartBadge();
  // Custom event lets checkout.js re-render whenever cart data changes
  document.dispatchEvent(new CustomEvent("cart:loaded", { detail: cart }));
}

// Same variant key as orders route — id|color|size
const cartItemKey = (i) => `${String(i.id)}|${i.color || ""}|${i.size || ""}`;

// Single place that updates state, persists, refreshes the badge, and toasts
function commitCart(nextCart, toastMsg) {
  cart = nextCart;
  updateCartBadge();

  if (getToken()) {
    cartRequest("PUT", { cart }).catch((err) => {
      console.error("Cart save error:", err.message);
      showToast("Could not save cart", "error");
    });
  } else {
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(cart));
  }

  if (toastMsg) showToast(toastMsg);
}

// -------- Cart mutations (all immutable) --------

// Adds by matching product + color + size. Same variant → qty sums.
// Different color/size of the same product → separate line item.
function addToCart(product, quantity = 1) {
  const id = String(product.id || product._id);
  const newItem = { ...product, id, qty: quantity, selected: true };
  const key = cartItemKey(newItem);
  const exists = cart.some((item) => cartItemKey(item) === key);

  const next = exists
    ? cart.map((item) =>
        cartItemKey(item) === key
          ? { ...item, qty: item.qty + quantity }
          : item,
      )
    : [...cart, newItem];

  commitCart(next, "Item added to cart");
}

const toggleItemSelection = (id) =>
  commitCart(
    cart.map((item) =>
      String(item.id) === String(id)
        ? { ...item, selected: item.selected === false }
        : item,
    ),
  );

const updateItemQuantity = (id, qty) => {
  if (qty < 1) return;
  commitCart(
    cart.map((item) =>
      String(item.id) === String(id) ? { ...item, qty } : item,
    ),
  );
};

const removeFromCart = (id) =>
  commitCart(
    cart.filter((item) => String(item.id) !== String(id)),
    "Item removed from cart",
  );

const removeSelectedItems = () =>
  commitCart(cart.filter((item) => item.selected === false));

// Clear-all uses DELETE (server) or localStorage reset (guest)
function clearCart() {
  cart = [];
  updateCartBadge();

  if (getToken()) {
    cartRequest("DELETE").catch((err) => {
      console.error("Cart clear error:", err.message);
      showToast("Could not clear cart", "error");
    });
  } else {
    localStorage.setItem(GUEST_CART_KEY, "[]");
  }
  showToast("Cart cleared");
}

// -------- Derived values --------

const sum = (items, fn) => items.reduce((total, item) => total + fn(item), 0);
const getSelectedItems = () => cart.filter((item) => item.selected !== false);
const getSelectedCount = () => sum(getSelectedItems(), (i) => i.qty);
const getSelectedTotal = () => sum(getSelectedItems(), (i) => i.price * i.qty);
const getCartCount = () => sum(cart, (i) => i.qty);
const getCartTotal = () => sum(cart, (i) => i.price * i.qty);

// Header badge count
function updateCartBadge() {
  const badge = document.querySelector("#cart-count");
  if (!badge) return;
  const count = getCartCount();
  badge.textContent = count;
  badge.classList.toggle("d-none", count === 0);
}

// -------- Boot + cache restoration --------

// await ensures no user click fires "Add to Cart" before initial GET finishes
// (would otherwise wipe the DB cart with just the newly added item).
document.addEventListener("DOMContentLoaded", async () => {
  cart = getToken() ? [] : readGuestCart();
  updateCartBadge();
  await syncCartFromServer();
});

// Re-sync when browser restores from Back/Forward cache
window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    updateCartBadge();
    syncCartFromServer();
  }
});
