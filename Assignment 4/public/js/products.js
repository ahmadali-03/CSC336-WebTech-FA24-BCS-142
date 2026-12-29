/* ============================================================
   PRODUCTS
   - Fetches /api/products, renders grids + product detail
   - Favorites (heart) backed by /api/favorites/toggle
   ============================================================ */

let allProducts = [];
let favoriteIds = new Set();

// Show "Added!" on a button, then flip back after a short delay.
// Used by both the card "Add to Cart" and the detail page button.
function flashButton(btn, text, reset = "Add to Cart") {
  btn.textContent = text;
  setTimeout(() => {
    btn.textContent = reset;
  }, 1000);
}

// -------- API calls --------

async function fetchProducts() {
  try {
    const response = await fetch("/api/products");
    if (!response.ok) throw new Error(`Status ${response.status}`);
    allProducts = await response.json();
    return allProducts;
  } catch (error) {
    console.error("Failed to load products from API:", error.message);
    return [];
  }
}

async function fetchFavoriteIds() {
  const token = getToken();
  if (!token) {
    favoriteIds = new Set();
    return favoriteIds;
  }
  try {
    const res = await fetch("/api/favorites", {
      cache: "no-store",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const data = await res.json();
      favoriteIds = new Set((data.ids || []).map(String));
    }
  } catch (error) {
    console.error("Failed to load favorites:", error.message);
  }
  return favoriteIds;
}

async function toggleFavorite(productId, btn) {
  const token = getToken();
  if (!token) {
    showToast("Please log in to save favorites", "error");
    return;
  }
  try {
    const res = await fetch("/api/favorites/toggle", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ productId }),
    });
    if (!res.ok) return;
    const data = await res.json();
    favoriteIds = new Set((data.ids || []).map(String));

    // Update the heart icon in-place
    if (btn) {
      const icon = btn.querySelector("i");
      if (icon) {
        icon.className = data.favorited
          ? "bi bi-heart-fill text-danger"
          : "bi bi-heart";
      }
    }
    showToast(data.favorited ? "Added to favorites" : "Removed from favorites");
  } catch (error) {
    console.error("Favorite toggle error:", error.message);
  }
}

async function fetchProductBySlug(slug) {
  try {
    const response = await fetch(`/api/products/${encodeURIComponent(slug)}`);
    if (!response.ok) return null;
    return await response.json();
  } catch (error) {
    console.error("Failed to load product detail:", error.message);
    return null;
  }
}

// -------- Helpers --------

// Default color/size for a product (used by homepage "Add to Cart" click)
function getDefaultVariant(product) {
  return {
    color: product.colors?.[0]?.name ?? "Default",
    size: product.sizes?.[0] ?? "One Size",
  };
}

// Convert a DB product (uses _id) to the cart's expected shape (uses id)
function toCartItem(product) {
  return { ...product, id: product._id };
}

// -------- Homepage cards --------

function createProductCard(product) {
  const { _id, slug, brand, name, price, image, altImage } = product;
  const isFav = favoriteIds.has(String(_id));

  return `
    <div class="col-6 col-md-3 product mb-4">
      <div class="position-relative">
        <button type="button"
          class="btn-card-fav position-absolute top-0 end-0 m-2 border-0 bg-white rounded-circle shadow-sm"
          data-id="${_id}" aria-label="Toggle favorite" title="Save to favorites">
          <i class="bi ${isFav ? "bi-heart-fill text-danger" : "bi-heart"}"></i>
        </button>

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
      </div>
      <button type="button" class="btn-card-cart mt-2" data-id="${_id}">Add to Cart</button>
    </div>
  `;
}

function renderCategory(products, category, targetSelector) {
  const el = document.querySelector(targetSelector);
  if (!el) return;
  el.innerHTML = products
    .filter((p) => p.category === category)
    .map(createProductCard)
    .join("");
}

function renderProductGrids(products) {
  renderCategory(products, "new-arrivals", "#new-arrivals-grid");
  renderCategory(products, "parisian-edit", "#parisian-edit-grid");
}

// -------- Product detail page --------

// Friendly 404 view (only rendered when the slug doesn't match any product)
function renderProductNotFound(container) {
  document.title = "Product not found | 24S";
  container.innerHTML = `
    <div class="breadcrumb-text">
      <a href="/">Home</a> <i class="bi bi-chevron-right"></i>
      <span>Product not found</span>
    </div>
    <div class="text-center py-5">
      <h2 class="mb-3">Product not found</h2>
      <p class="text-muted mb-4">
        We couldn't find that item. It may have moved or been removed.
      </p>
      <a href="/" class="continue-link">Continue shopping</a>
    </div>
  `;
}

async function renderProductDetail() {
  const detailContainer = document.querySelector("#product-detail-container");
  if (!detailContainer) return;

  // Slug comes from the server-rendered data-slug attribute
  const slug = detailContainer.dataset.slug;
  const product = slug ? await fetchProductBySlug(slug) : null;
  if (!product) {
    renderProductNotFound(detailContainer);
    return;
  }

  document.title = `${product.name} | 24S`;

  // Element handles
  const imgEl = document.querySelector("#detail-image");
  const brandEl = document.querySelector("#detail-brand");
  const nameEl = document.querySelector("#detail-name");
  const priceEl = document.querySelector("#detail-price");
  const colorEl = document.querySelector("#detail-color");
  const swatchesEl = document.querySelector("#detail-color-swatches");
  const sizeSelect = document.querySelector("#detail-size");
  const descEl = document.querySelector("#detail-description");
  const addBtn = document.querySelector("#detail-add-to-cart");
  const qtyInput = document.querySelector("#detail-qty");

  let selectedColor = product.colors?.[0]?.name ?? "Default";

  // Fill static fields
  if (imgEl) {
    imgEl.src = product.image;
    imgEl.alt = product.name;
  }
  if (brandEl) brandEl.textContent = product.brand;
  if (nameEl) nameEl.textContent = product.name;
  if (priceEl) priceEl.textContent = `€${product.price.toLocaleString()}`;
  if (colorEl) colorEl.textContent = `Color : ${selectedColor}`;
  if (descEl) descEl.textContent = product.description;

  // Color swatches — hex passed via --swatch custom property.
  // Styling comes from CSS (.color-circle { background-color: var(--swatch) })
  // so no inline background-color is needed.
  if (swatchesEl && product.colors) {
    swatchesEl.innerHTML = product.colors
      .map(
        (c, index) => `
          <span class="color-circle ${index === 0 ? "selected-color" : ""}"
            data-color="${c.name}" title="${c.name}"
            style="--swatch: ${c.hex};"></span>
        `,
      )
      .join("");

    swatchesEl.addEventListener("click", (event) => {
      const swatch = event.target.closest(".color-circle");
      if (!swatch) return;
      selectedColor = swatch.dataset.color;
      if (colorEl) colorEl.textContent = `Color : ${selectedColor}`;
      swatchesEl
        .querySelectorAll(".color-circle")
        .forEach((el) => el.classList.remove("selected-color"));
      swatch.classList.add("selected-color");
    });
  }

  // Size dropdown
  if (sizeSelect && product.sizes) {
    sizeSelect.innerHTML = product.sizes
      .map((s) => `<option value="${s}">${s}</option>`)
      .join("");
  }

  // Add to cart
  if (addBtn) {
    addBtn.addEventListener("click", () => {
      const qty = qtyInput ? Math.max(1, parseInt(qtyInput.value, 10) || 1) : 1;
      const size = sizeSelect?.value || product.sizes?.[0] || "One Size";
      addToCart({ ...toCartItem(product), color: selectedColor, size }, qty);
      flashButton(addBtn, "Added to Cart!", "Add to cart");
    });
  }
}

// -------- Boot --------

document.addEventListener("DOMContentLoaded", async () => {
  // Homepage: load products + favorites, then render grids
  if (
    document.querySelector("#new-arrivals-grid") ||
    document.querySelector("#parisian-edit-grid")
  ) {
    const [products] = await Promise.all([fetchProducts(), fetchFavoriteIds()]);
    renderProductGrids(products);
  }

  // Product page: hydrate the detail view
  if (document.querySelector("#product-detail-container")) {
    await renderProductDetail();
  }

  // Event delegation — one listener for all card-level buttons
  document.body.addEventListener("click", (event) => {
    const favBtn = event.target.closest(".btn-card-fav");
    if (favBtn) {
      event.preventDefault();
      event.stopPropagation();
      toggleFavorite(favBtn.dataset.id, favBtn);
      return;
    }

    const btn = event.target.closest(".btn-card-cart");
    if (!btn) return;

    const product = allProducts.find((p) => p._id === btn.dataset.id);
    if (!product) return;

    addToCart({ ...toCartItem(product), ...getDefaultVariant(product) }, 1);
    flashButton(btn, "Added!");
  });
});
