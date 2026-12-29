/* ----------------------------------------------------------------
   AUTHENTICATION
    JWT + user object in localStorage
    Header "Hi, Name / Logout" UI
    Login & register forms (regex + fetch)
    Guest-cart merge after login (see mergeGuestCartIntoAccount)
   ---------------------------------------------------------------*/

const TOKEN_KEY = "24s_token";
const USER_KEY = "24s_user";
const GUEST_CART_KEY = "24s_cart_guest"; // also read by cart.js

// Same regex rules as server/routes/auth.js
const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*?_~])[A-Za-z0-9!@#$%^&*?_~]{8,}$/;

// -------- Session helpers --------

function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function getCurrentUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveAuthSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

function logoutUser() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  window.location.href = "/";
}

// -------- Guest cart merge --------

// Before logging in, a visitor may have added items to localStorage.
// This runs right after successful login/register and moves those items
// into the user's DB cart (variant-aware: same id+color+size sums qty).
async function mergeGuestCartIntoAccount(token) {
  const raw = localStorage.getItem(GUEST_CART_KEY);
  if (!raw) return; // no guest cart → nothing to merge

  let guestCart;
  try {
    guestCart = JSON.parse(raw);
  } catch {
    return;
  }
  if (!Array.isArray(guestCart) || guestCart.length === 0) return;

  // 1. Fetch the user's existing DB cart
  const getRes = await fetch("/api/cart", {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  const existing = getRes.ok ? (await getRes.json()).cart || [] : [];

  // 2. Combine guest + DB (sum qty for identical variants)
  const keyOf = (i) => `${String(i.id)}|${i.color || ""}|${i.size || ""}`;
  const merged = existing.map((i) => ({ ...i }));
  for (const guestItem of guestCart) {
    const key = keyOf(guestItem);
    const match = merged.find((m) => keyOf(m) === key);
    if (match) match.qty += guestItem.qty;
    else merged.push({ ...guestItem });
  }

  // 3. Save merged cart to DB, then clear localStorage
  const putRes = await fetch("/api/cart", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ cart: merged }),
  });
  if (putRes.ok) localStorage.removeItem(GUEST_CART_KEY);
}

// -------- Header UI --------

// Renders the account slot: "Sign in" link when logged out,
// "Hi, <firstName> / Logout" when logged in.
function updateAuthHeader() {
  const slot = document.querySelector("#auth-header-slot");
  if (!slot) return;

  const user = getCurrentUser();
  if (!user || !getToken()) {
    slot.innerHTML = `<a href="/login" title="Sign in"><i class="bi bi-person"></i></a>`;
    return;
  }

  // .split(" ")[0] can throw if name is missing → fall back to "there"
  const firstName = (user.name || "there").split(" ")[0];
  slot.innerHTML = `
    <span class="small fw-semibold ms-3 text-nowrap" title="${user.email}">
      Hi, ${firstName}
    </span>
    <button type="button" id="logout-btn"
      class="btn btn-link btn-sm text-dark text-decoration-underline p-0 ms-2 small">
      Logout
    </button>
  `;

  document.querySelector("#logout-btn")?.addEventListener("click", logoutUser);
}

// -------- Shared submit flow for login + register --------

// Both forms: POST → check response → save session → merge guest cart → redirect.
// Validation happens BEFORE this is called (caller's responsibility).
async function submitAuthRequest({ url, payload, errorEl }) {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json();

    if (!response.ok) {
      errorEl.textContent = data.message || "Request failed.";
      errorEl.classList.remove("d-none");
      return;
    }

    saveAuthSession(data.token, data.user);

    // Best-effort cart merge — if it fails, still let the user through
    try {
      await mergeGuestCartIntoAccount(data.token);
    } catch (mergeErr) {
      console.error("Guest cart merge failed:", mergeErr.message);
    }

    window.location.href = "/";
  } catch {
    errorEl.textContent = "Network error. Please try again.";
    errorEl.classList.remove("d-none");
  }
}

// -------- Form wiring --------

document.addEventListener("DOMContentLoaded", () => {
  updateAuthHeader();

  // Login form
  document.querySelector("#login-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const errorEl = document.querySelector("#login-error");
    const email = document.querySelector("#login-email").value.trim();
    const password = document.querySelector("#login-password").value;
    errorEl.classList.add("d-none");

    if (!EMAIL_REGEX.test(email)) {
      errorEl.textContent =
        "Please enter a valid email address (e.g. ahmad@gmail.com).";
      errorEl.classList.remove("d-none");
      return;
    }

    submitAuthRequest({
      url: "/api/auth/login",
      payload: { email, password },
      errorEl,
    });
  });

  // Register form
  document
    .querySelector("#register-form")
    ?.addEventListener("submit", (event) => {
      event.preventDefault();
      const errorEl = document.querySelector("#register-error");
      const name = document.querySelector("#register-name").value.trim();
      const email = document.querySelector("#register-email").value.trim();
      const password = document.querySelector("#register-password").value;
      errorEl.classList.add("d-none");

      if (!EMAIL_REGEX.test(email)) {
        errorEl.textContent =
          "Please enter a valid email address (e.g. ahmad@gmail.com).";
        errorEl.classList.remove("d-none");
        return;
      }
      if (!PASSWORD_REGEX.test(password)) {
        errorEl.textContent =
          "Password must be at least 8 characters with uppercase, lowercase, and a safe symbol (!@#$%^&*?_~).";
        errorEl.classList.remove("d-none");
        return;
      }

      submitAuthRequest({
        url: "/api/auth/register",
        payload: { name, email, password },
        errorEl,
      });
    });
});
