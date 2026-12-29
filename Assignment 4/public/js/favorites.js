/* ============================================================
   FAVORITES PAGE (/favorites)
   - Fetches the logged-in user's favorite products from /api/favorites
   - Renders them as product cards with Remove + Add to Cart buttons
   - Handles 3 states: not logged in · empty · populated
   - Reuses the same card markup as homepage product grids
   ============================================================ */

// Map of productId → full product object (for the "Add to Cart" click)
// Filled during renderFavoritesPage so we don't have to re-fetch each product
const favoritesMap = new Map();

// Reusable product card for the favorites page.
// Same classes as the homepage card — but with a Remove button instead of a heart.
function buildFavoriteCard(product) {
  const { _id, slug, brand, name, price, image, altImage } = product;

  return `
    <div class="col-6 col-md-3 product mb-4">
      <a href="/product/${slug}" class="product-link">
        <div class="image-wrapper">
          <img src="${image}" class="primary-img" alt="${name}" />
          <img src="${altImage}" class="secondary-img" alt="${name} alt" />
        </div>
        <hr />
        <div class="product-brand">${brand}</div>
        <div class="product-name">${name}</div>
        <div class="product-price">€${price.toLocaleString()}</div>
      </a>

      <!-- Add to Cart button uses both .btn-card-cart (styling) and .fav-add-to-cart (handler marker) -->
      <button type="button"
        class="btn-card-cart mt-2 fav-add-to-cart"
        data-id="${_id}">
        Add to Cart
      </button>

      <!-- Remove button uses existing .bag-text-btn styling -->
      <button type="button"
        class="bag-text-btn mt-2 fav-remove"
        data-id="${_id}">
        <i class="bi bi-heart-fill text-danger"></i> <span>Remove</span>
      </button>
    </div>
  `;
}

// Fetches and renders the favorites grid based on the current auth state
async function renderFavoritesPage() {
  const grid = document.querySelector("#favorites-grid");
  const authWarning = document.querySelector("#fav-auth-warning");
  if (!grid) return;

  // ---- State 1: not logged in ----
  const token = getToken();
  if (!token) {
    if (authWarning) authWarning.classList.remove("d-none");
    grid.innerHTML = "";
    return;
  }

  // ---- Fetch favorites from the API ----
  try {
    const res = await fetch("/api/favorites", {
      cache: "no-store",
      headers: { Authorization: `Bearer ${token}` },
    });

    // Token expired → treat as logged out
    if (res.status === 401) {
      if (authWarning) authWarning.classList.remove("d-none");
      grid.innerHTML = "";
      return;
    }

    const data = await res.json();
    const favorites = data.favorites || [];

    // ---- State 2: logged in but empty ----
    if (favorites.length === 0) {
      grid.innerHTML = `
        <div class="col-12 text-center py-5 border-top border-bottom">
          <p class="mb-3">You haven't saved any items yet.</p>
          <a href="/" class="continue-link">Continue shopping</a>
        </div>
      `;
      return;
    }

    // ---- State 3: populated ----
    // Cache products so the Add-to-Cart handler doesn't need to re-fetch
    favoritesMap.clear();
    favorites.forEach((p) => favoritesMap.set(String(p._id), p));

    grid.innerHTML = favorites.map(buildFavoriteCard).join("");
  } catch (error) {
    console.error("Failed to load favorites:", error.message);
    grid.innerHTML = `<div class="col-12 text-center py-5">Could not load favorites. Please try again.</div>`;
  }
}

// Remove a product from favorites via the toggle API, then re-render
async function removeFavorite(productId) {
  const token = getToken();
  if (!token) return;

  try {
    const res = await fetch("/api/favorites/toggle", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ productId }),
    });

    if (res.ok) {
      showToast("Removed from favorites");
      await renderFavoritesPage();
    }
  } catch (error) {
    console.error("Remove favorite error:", error.message);
  }
}

// Default color/size for a product — mirrors the helper in products.js
// (products.js is NOT loaded on this page, so we define it locally)
function defaultVariant(product) {
  return {
    color: product.colors?.[0]?.name ?? "Default",
    size: product.sizes?.[0] ?? "One Size",
  };
}

// -------- Boot --------

document.addEventListener("DOMContentLoaded", () => {
  renderFavoritesPage();

  // Event delegation: one listener on the grid for both buttons
  const grid = document.querySelector("#favorites-grid");
  if (!grid) return;

  grid.addEventListener("click", async (event) => {
    // ---- Remove button ----
    const removeBtn = event.target.closest(".fav-remove");
    if (removeBtn) {
      await removeFavorite(removeBtn.dataset.id);
      return;
    }

    // ---- Add to Cart button ----
    const cartBtn = event.target.closest(".fav-add-to-cart");
    if (!cartBtn) return;

    // Look up the cached product (no extra fetch needed)
    const product = favoritesMap.get(String(cartBtn.dataset.id));
    if (!product) return;

    // addToCart handles the _id → id conversion internally
    addToCart({ ...product, id: product._id, ...defaultVariant(product) }, 1);

    // Brief button feedback
    cartBtn.textContent = "Added!";
    setTimeout(() => {
      cartBtn.textContent = "Add to Cart";
    }, 1000);
  });
});
