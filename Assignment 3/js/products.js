/* ============================================================
   PRODUCT DATA + RENDERING
   ============================================================ */

// Products loaded from products.json (used by the homepage card click handler)
let allProducts = [];

// Fetch products.json with async/await + response.ok check
async function fetchProducts() {
  try {
    const response = await fetch("./products.json");
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }
    allProducts = await response.json();
    return allProducts;
  } catch (error) {
    console.error("Failed to load products:", error.message);
    return [];
  }
}

// Default color/size for a product when the user hasn't picked one yet
function getDefaultVariant(product) {
  return {
    color: product.colors?.[0]?.name ?? "Default",
    size: product.sizes?.[0] ?? "One Size",
  };
}

/* ============================================================
   HOMEPAGE — PRODUCT CARDS
   ============================================================ */

// Build the HTML for one product card (used by both grids)
function createProductCard(product) {
  const { id, slug, brand, name, price, image, altImage } = product;

  return `
    <div class="col-6 col-md-3 product mb-4">
      <a href="product.html?item=${slug}" style="text-decoration: none; color: black">
        <div class="image-wrapper">
          <img src="${image}" class="primary-img" alt="${name}" />
          <img src="${altImage}" class="secondary-img" alt="${name} alt" />
        </div>
        <hr />
        <div class="product-brand">${brand}</div>
        <div class="product-name">${name}</div>
        <div class="product-price">€${price.toLocaleString()}</div>
      </a>
      <button type="button" class="btn-card-cart mt-2" data-id="${id}">
        Add to Cart
      </button>
    </div>
  `;
}

// Render one category into a target element (silently skips missing targets)
function renderCategory(products, category, targetSelector) {
  const el = document.querySelector(targetSelector);
  if (!el) return;

  const items = products.filter((p) => p.category === category);
  el.innerHTML = items.map(createProductCard).join("");
}

// Render both grids on index.html
function renderProductGrids(products) {
  renderCategory(products, "new-arrivals", "#new-arrivals-grid");
  renderCategory(products, "parisian-edit", "#parisian-edit-grid");
}

/* ============================================================
   PRODUCT DETAIL PAGE
   ============================================================ */

// Friendly "not found" UI used when ?item=<slug> doesn't match a product
function renderProductNotFound(container) {
  document.title = "Product not found | 24S";
  container.innerHTML = `
    <div class="breadcrumb-text">
      <a href="index.html">Home</a> <i class="bi bi-chevron-right"></i>
      <span>Product not found</span>
    </div>
    <div class="text-center py-5">
      <h2 class="mb-3">Product not found</h2>
      <p class="text-muted mb-4">
        We couldn't find that item. It may have moved or been removed.
      </p>
      <a href="index.html" class="continue-link">Continue shopping</a>
    </div>
  `;
}

// Populate product.html based on the ?item=<slug> query string
function renderProductDetail(products) {
  const detailContainer = document.querySelector("#product-detail-container");
  if (!detailContainer || products.length === 0) return;

  // Read ?item=<slug> from the URL and find the matching product
  const params = new URLSearchParams(window.location.search);
  const slug = params.get("item");
  const product = products.find((p) => p.slug === slug);

  // If the slug doesn't match any product, show a friendly error page
  // (instead of silently falling back to the first product)
  if (!product) {
    renderProductNotFound(detailContainer);
    return;
  }

  document.title = `${product.name} | 24S`;

  // Element references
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

  // Current selection (starts at the first color in products.json)
  let selectedColor = product.colors?.[0]?.name ?? "Default";

  // --- Static fields ---
  if (imgEl) {
    imgEl.src = product.image;
    imgEl.alt = product.name;
  }
  if (brandEl) brandEl.textContent = product.brand;
  if (nameEl) nameEl.textContent = product.name;
  if (priceEl) priceEl.textContent = `€${product.price.toLocaleString()}`;
  if (colorEl) colorEl.textContent = `Color : ${selectedColor}`;
  if (descEl) descEl.textContent = product.description;

  // --- Color swatches (clickable) ---
  if (swatchesEl && product.colors) {
    swatchesEl.innerHTML = product.colors
      .map(
        (c, index) => `
        <span
          class="color-circle ${index === 0 ? "selected-color" : ""}"
          data-color="${c.name}"
          title="${c.name}"
          style="background-color: ${c.hex};"
        ></span>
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

  // --- Size dropdown ---
  if (sizeSelect && product.sizes) {
    sizeSelect.innerHTML = product.sizes
      .map((s) => `<option value="${s}">${s}</option>`)
      .join("");
  }

  // --- Add to cart ---
  if (addBtn) {
    addBtn.addEventListener("click", () => {
      const qty = qtyInput ? Math.max(1, parseInt(qtyInput.value, 10) || 1) : 1;
      const size = sizeSelect?.value || product.sizes?.[0] || "One Size";

      addToCart({ ...product, color: selectedColor, size }, qty);

      addBtn.textContent = "Added to Cart!";
      setTimeout(() => {
        addBtn.textContent = "Add to cart";
      }, 1200);
    });
  }
}

/* ============================================================
   BOOT
   ============================================================ */

document.addEventListener("DOMContentLoaded", async () => {
  const products = await fetchProducts();
  renderProductGrids(products);
  renderProductDetail(products);

  // Event delegation: one listener handles every "Add to Cart" card button
  document.body.addEventListener("click", (event) => {
    const btn = event.target.closest(".btn-card-cart");
    if (!btn) return;

    const product = allProducts.find((p) => p.id === Number(btn.dataset.id));
    if (!product) return;

    addToCart({ ...product, ...getDefaultVariant(product) }, 1);

    btn.textContent = "Added!";
    setTimeout(() => {
      btn.textContent = "Add to Cart";
    }, 1000);
  });
});
