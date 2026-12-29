/* ============================================================
   CART PAGE RENDERING & CHECKOUT (Calls POST /api/orders)
   ============================================================ */

function formatEuro(value) {
  return `€${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatEuroShort(value) {
  return `€${value.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

function renderEmptyCart(container, totalEl, countEl) {
  container.innerHTML = `
    <div class="text-center py-5 border-top border-bottom">
      <p class="mb-3">Your shopping bag is currently empty.</p>
    </div>
  `;
  if (totalEl) totalEl.textContent = "€0.00";
  if (countEl) countEl.textContent = "0 items selected";
}

function buildCartItemHtml(item) {
  const metaParts = [
    `<a href="/product/${item.slug}" class="text-dark text-decoration-none">${item.name}</a>`,
  ];
  if (item.color) {
    metaParts.push(
      `<span class="bag-sep">|</span><span>Color : ${item.color}</span>`,
    );
  }
  if (item.size) {
    metaParts.push(
      `<span class="bag-sep">|</span><span>Size : ${item.size}</span>`,
    );
  }

  return `
    <div class="bag-item">
      <div class="bag-check">
        <input
          type="checkbox"
          class="form-check-input item-select"
          data-id="${item.id}"
          ${item.selected !== false ? "checked" : ""}
          aria-label="Select ${item.name}"
        />
      </div>

      <div class="bag-thumb">
        <img src="${item.image}" alt="${item.name}" />
      </div>

      <div class="bag-details">
        <div class="bag-brand">${item.brand}</div>
        <div class="bag-meta">
          ${metaParts.join(" ")}
          <span class="bag-sep">|</span>
          <span class="bag-qty">
            Qty :
            <button
              type="button"
              class="bag-qty-btn qty-dec"
              data-id="${item.id}"
              ${item.qty <= 1 ? "disabled" : ""}
              aria-label="Decrease quantity"
            >-</button>
            <span class="px-1 fw-semibold">${item.qty}</span>
            <button
              type="button"
              class="bag-qty-btn qty-inc"
              data-id="${item.id}"
              aria-label="Increase quantity"
            >+</button>
          </span>
        </div>

        <div class="bag-item-actions">
          <button type="button" class="bag-text-btn remove-item" data-id="${item.id}">
            <i class="bi bi-x-lg"></i> <span>Delete</span>
          </button>
        </div>
      </div>

      <div class="bag-price">${formatEuroShort(item.price * item.qty)}</div>
    </div>
  `;
}

function renderCartPage() {
  const container = document.querySelector("#cart-items");
  const totalEl = document.querySelector("#cart-total");
  const countEl = document.querySelector("#cart-summary-count");
  if (!container) return;

  const clearBtn = document.querySelector("#clear-cart-btn");
  if (clearBtn) clearBtn.classList.toggle("d-none", cart.length === 0);

  if (cart.length === 0) {
    renderEmptyCart(container, totalEl, countEl);
    return;
  }

  container.innerHTML = cart.map(buildCartItemHtml).join("");

  if (totalEl) totalEl.textContent = formatEuro(getSelectedTotal());
  if (countEl) {
    const n = getSelectedCount();
    countEl.textContent = `${n} ${n === 1 ? "item" : "items"} selected`;
  }
}

/* ============================================================
   REGEX VALIDATORS
   ============================================================ */

const isValidName = (v) => /^[a-zA-Z\s]{2,50}$/.test(v.trim());
const isValidEmail = (v) => /^[\w.+-]+@[\w-]+\.[a-zA-Z]{2,}$/.test(v.trim());
const isValidPakPhone = (v) => /^03\d{2}-\d{7}$/.test(v.trim());
const isValidAddress = (v) => /^.{10,}$/.test(v.trim());

function setFieldError(inputSelector, errorSelector, message) {
  const input = document.querySelector(inputSelector);
  const errorEl = document.querySelector(errorSelector);
  if (!input || !errorEl) return;

  errorEl.textContent = message;
  input.classList.toggle("is-invalid", Boolean(message));
}

const CHECKOUT_FIELDS = [
  {
    input: "#checkout-name",
    error: "#name-error",
    validator: isValidName,
    message: "Enter a valid full name (letters only, min 2 characters).",
  },
  {
    input: "#checkout-email",
    error: "#email-error",
    validator: isValidEmail,
    message: "Enter a valid email address (e.g. name@example.com).",
  },
  {
    input: "#checkout-phone",
    error: "#phone-error",
    validator: isValidPakPhone,
    message: "Enter a valid phone number (e.g. 0300-1234567).",
  },
  {
    input: "#checkout-address",
    error: "#address-error",
    validator: isValidAddress,
    message: "Enter a complete delivery address (at least 10 characters).",
  },
];

function validateCheckoutForm() {
  let valid = true;
  CHECKOUT_FIELDS.forEach(({ input, error, validator, message }) => {
    const el = document.querySelector(input);
    const value = el ? el.value : "";
    const ok = validator(value);
    setFieldError(input, error, ok ? "" : message);
    if (!ok) valid = false;
  });
  return valid;
}

/* ============================================================
   EVENT WIRING
   ============================================================ */

// Re-render cart page as soon as MongoDB cart finishes loading
document.addEventListener("cart:loaded", renderCartPage);

document.addEventListener("DOMContentLoaded", () => {
  renderCartPage();

  // Cart item quantity (+/-) and Delete via event delegation
  const cartContainer = document.querySelector("#cart-items");
  if (cartContainer) {
    cartContainer.addEventListener("click", (event) => {
      const incBtn = event.target.closest(".qty-inc");
      const decBtn = event.target.closest(".qty-dec");
      const removeBtn = event.target.closest(".remove-item");

      if (incBtn) {
        const id = incBtn.dataset.id; // String MongoDB _id
        const item = cart.find((i) => String(i.id) === id);
        if (item) updateItemQuantity(item.id, item.qty + 1);
        renderCartPage();
      } else if (decBtn) {
        const id = decBtn.dataset.id;
        const item = cart.find((i) => String(i.id) === id);
        if (item && item.qty > 1) updateItemQuantity(item.id, item.qty - 1);
        renderCartPage();
      } else if (removeBtn) {
        const id = removeBtn.dataset.id;
        const item = cart.find((i) => String(i.id) === id);
        if (item) removeFromCart(item.id);
        renderCartPage();
      }
    });

    // Checkbox selection toggle
    cartContainer.addEventListener("change", (event) => {
      const checkbox = event.target.closest(".item-select");
      if (!checkbox) return;
      const item = cart.find((i) => String(i.id) === checkbox.dataset.id);
      if (item) toggleItemSelection(item.id);
      renderCartPage();
    });
  }

  // "Remove all items" button
  const clearBtn = document.querySelector("#clear-cart-btn");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      if (cart.length === 0) return;
      const count = getCartCount();
      const total = getCartTotal();
      if (
        confirm(
          `Remove all ${count} item${count === 1 ? "" : "s"} (total ${formatEuro(total)}) from your bag?`,
        )
      ) {
        clearCart();
        renderCartPage();
      }
    });
  }

  // Checkout form submission -> sends protected POST /api/orders request
  const form = document.querySelector("#checkout-form");
  const successBox = document.querySelector("#order-success");
  const authWarning = document.querySelector("#order-auth-warning");
  if (!form) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (authWarning) authWarning.classList.add("d-none");
    if (successBox) successBox.classList.add("d-none");

    // 1. Ensure user is logged in (has JWT token from auth.js)
    const token = typeof getToken === "function" ? getToken() : null;
    if (!token) {
      if (authWarning) authWarning.classList.remove("d-none");
      return;
    }

    // 2. Ensure at least one item is checked
    const selectedItems = getSelectedItems();
    if (selectedItems.length === 0) {
      setFieldError(
        "#checkout-name",
        "#name-error",
        "Select at least one item to check out.",
      );
      return;
    }

    // 3. Run regex validation
    if (!validateCheckoutForm()) return;

    // 4. Gather shipping info and send to Express backend
    const shippingInfo = {
      fullName: document.querySelector("#checkout-name").value.trim(),
      email: document.querySelector("#checkout-email").value.trim(),
      phone: document.querySelector("#checkout-phone").value.trim(),
      address: document.querySelector("#checkout-address").value.trim(),
    };

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          // Attach JWT bearer token so requireAuth middleware allows this request
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ items: selectedItems, shippingInfo }),
      });

      const data = await response.json();

      // Handle expired/invalid token (401 Unauthorized)
      if (response.status === 401) {
        if (authWarning) authWarning.classList.remove("d-none");
        return;
      }

      if (!response.ok) {
        setFieldError(
          "#checkout-name",
          "#name-error",
          data.message || "Could not place order.",
        );
        return;
      }

      // 5. Success! Remove purchased items from cart and show Order ID
      removeSelectedItems();
      renderCartPage();
      form.reset();

      if (successBox) {
        successBox.textContent =
          `Order placed successfully! Order ID: ${data.orderId}. ` +
          `Total paid: ${formatEuro(data.total)}.`;
        successBox.classList.remove("d-none");
      }
    } catch (err) {
      setFieldError(
        "#checkout-name",
        "#name-error",
        "Network error. Please try again.",
      );
    }
  });
});
