/* ============================================================
   CART PAGE RENDERING
   ============================================================ */

// Format a number as "€1,234.56"
function formatEuro(value) {
  return `€${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

// Format a line subtotal as "€720" (no decimals if the value is whole)
function formatEuroShort(value) {
  return `€${value.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

// Fill the container with the "empty bag" message.
// NOTE: the "Continue shopping" link lives in the .bag-actions block below
// (cart.html), so we don't repeat it here — only one link is shown.
function renderEmptyCart(container, totalEl, countEl) {
  container.innerHTML = `
    <div class="text-center py-5 border-top border-bottom">
      <p class="mb-3">Your shopping bag is currently empty.</p>
    </div>
  `;
  if (totalEl) totalEl.textContent = "€0.00";
  if (countEl) countEl.textContent = "0 items selected";
}

// Build the HTML for one cart row
function buildCartItemHtml(item) {
  // Build the "name | color | size" meta block without repeating separators
  const metaParts = [
    `<a href="product.html?item=${item.slug}" class="text-dark text-decoration-none">${item.name}</a>`,
  ];
  if (item.color)
    metaParts.push(
      `<span class="bag-sep">|</span><span>Color : ${item.color}</span>`,
    );
  if (item.size)
    metaParts.push(
      `<span class="bag-sep">|</span><span>Size : ${item.size}</span>`,
    );

  return `
    <div class="bag-item">
      <!-- Selection checkbox -->
      <div class="bag-check">
        <input
          type="checkbox"
          class="form-check-input item-select"
          data-id="${item.id}"
          ${item.selected !== false ? "checked" : ""}
          aria-label="Select ${item.name}"
        />
      </div>

      <!-- Product thumbnail -->
      <div class="bag-thumb">
        <img src="${item.image}" alt="${item.name}" />
      </div>

      <!-- Product details & inline actions -->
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
          <button type="button" class="bag-text-btn">
            <i class="bi bi-heart"></i> <span>Move to my Lovelist</span>
          </button>
        </div>
      </div>

      <!-- Right-aligned line subtotal -->
      <div class="bag-price">${formatEuroShort(item.price * item.qty)}</div>
    </div>
  `;
}

// Render the whole cart page (items + summary totals)
function renderCartPage() {
  const container = document.querySelector("#cart-items");
  const totalEl = document.querySelector("#cart-total");
  const countEl = document.querySelector("#cart-summary-count");
  if (!container) return;

  // Toggle the "Remove all items" button: visible only when cart has items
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
   Kept as pure one-line functions so they're easy to test/read.
   ============================================================ */

// Letters and spaces only, 2–50 characters
const isValidName = (v) => /^[a-zA-Z\s]{2,50}$/.test(v.trim());

// Standard email: name@domain.tld
const isValidEmail = (v) => /^[\w.+-]+@[\w-]+\.[a-zA-Z]{2,}$/.test(v.trim());

// Pakistani mobile format: 03XX-XXXXXXX (e.g. 0300-1234567)
const isValidPakPhone = (v) => /^03\d{2}-\d{7}$/.test(v.trim());

// Anything with at least 10 characters (non-empty)
const isValidAddress = (v) => /^.{10,}$/.test(v.trim());

/* ============================================================
   FORM VALIDATION HELPERS
   ============================================================ */

// Show/clear the Bootstrap invalid state and error message for one field
function setFieldError(inputSelector, errorSelector, message) {
  const input = document.querySelector(inputSelector);
  const errorEl = document.querySelector(errorSelector);
  if (!input || !errorEl) return;

  errorEl.textContent = message;
  input.classList.toggle("is-invalid", Boolean(message));
}

// Declarative list of fields. Adding a new field is a one-line edit here.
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

// Validate every field, paint errors, and return the result.
function validateCheckoutForm() {
  let valid = true;

  CHECKOUT_FIELDS.forEach(({ input, error, validator, message }) => {
    const el = document.querySelector(input);
    const value = el ? el.value : "";
    const ok = validator(value);
    setFieldError(input, error, ok ? "" : message);
    if (!ok) valid = false;
  });

  const nameVal = document.querySelector("#checkout-name")?.value ?? "";
  return { valid, nameVal };
}

/* ============================================================
   EVENT WIRING
   ============================================================ */

document.addEventListener("DOMContentLoaded", () => {
  renderCartPage();

  // --- Cart item clicks (quantity + delete) via event delegation ---
  const cartContainer = document.querySelector("#cart-items");

  if (cartContainer) {
    cartContainer.addEventListener("click", (event) => {
      const incBtn = event.target.closest(".qty-inc");
      const decBtn = event.target.closest(".qty-dec");
      const removeBtn = event.target.closest(".remove-item");

      if (incBtn) {
        const id = Number(incBtn.dataset.id);
        const item = cart.find((i) => i.id === id);
        if (item) updateItemQuantity(id, item.qty + 1);
        renderCartPage();
      } else if (decBtn) {
        const id = Number(decBtn.dataset.id);
        const item = cart.find((i) => i.id === id);
        if (item && item.qty > 1) updateItemQuantity(id, item.qty - 1);
        renderCartPage();
      } else if (removeBtn) {
        removeFromCart(Number(removeBtn.dataset.id));
        renderCartPage();
      }
    });

    // --- Checkbox selection changes ---
    cartContainer.addEventListener("change", (event) => {
      const checkbox = event.target.closest(".item-select");
      if (!checkbox) return;

      toggleItemSelection(Number(checkbox.dataset.id));
      renderCartPage();
    });
  }

  // --- "Remove all items" button (uses clearCart + getCartTotal) ---
  const clearBtn = document.querySelector("#clear-cart-btn");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      if (cart.length === 0) return;

      const count = getCartCount();
      const total = getCartTotal();

      const ok = confirm(
        `Remove all ${count} item${count === 1 ? "" : "s"} ` +
          `(total ${formatEuro(total)}) from your bag?`,
      );

      if (ok) {
        clearCart();
        renderCartPage();
      }
    });
  }

  // --- Checkout form submission ---
  const form = document.querySelector("#checkout-form");
  const successBox = document.querySelector("#order-success");
  if (!form) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    // 1. Block checkout if nothing is selected
    if (getSelectedItems().length === 0) {
      setFieldError(
        "#checkout-name",
        "#name-error",
        "Select at least one item to check out.",
      );
      return;
    }

    // 2. Run regex validation on every field
    const { valid, nameVal } = validateCheckoutForm();
    if (!valid) {
      if (successBox) successBox.classList.add("d-none");
      return;
    }

    // 3. Success path: remove purchased items, reset form, show banner
    const orderTotal = getSelectedTotal();
    removeSelectedItems();
    renderCartPage();
    form.reset();

    if (successBox) {
      successBox.textContent =
        `Order placed successfully! Thank you, ${nameVal.trim()}. ` +
        `Total paid: ${formatEuro(orderTotal)}.`;
      successBox.classList.remove("d-none");
    }
  });
});
