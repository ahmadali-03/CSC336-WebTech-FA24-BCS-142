/* ============================================================
   NAVIGATION MENU (fetched from menu.json)
   ============================================================ */

// Build the HTML for one dropdown column (an array of link labels)
function buildDropdownColumn(labels) {
  return `
    <div class="col-lg-3 col-6">
      ${labels.map((label) => `<a href="#" class="dropdown-item">${label}</a>`).join("")}
    </div>
  `;
}

// Build the HTML for one top-level nav item (with or without a dropdown)
function buildNavItem(item) {
  const linkClass = item.isSale ? "sale-link" : "";

  // Simple link (e.g. "Sale" — no subfields)
  if (!item.columns || item.columns.length === 0) {
    return `<li class="nav-item"><a href="#" class="${linkClass}">${item.title}</a></li>`;
  }

  // Item with a dropdown panel of 4 columns
  const columnsHtml = item.columns.map(buildDropdownColumn).join("");

  return `
    <li class="nav-item">
      <a href="#" class="${linkClass}">${item.title}</a>
      <div class="dropdown-menu">
        <div class="row">${columnsHtml}</div>
      </div>
    </li>
  `;
}

// Fetch menu.json and render the navbar into #main-nav-list
async function loadMenu() {
  const navList = document.querySelector("#main-nav-list");
  if (!navList) return;

  try {
    const response = await fetch("./menu.json");
    if (!response.ok) {
      throw new Error(`Menu load failed with status ${response.status}`);
    }

    const menuItems = await response.json();
    navList.innerHTML = menuItems.map(buildNavItem).join("");
  } catch (error) {
    console.error("Failed to load menu:", error.message);
  }
}

document.addEventListener("DOMContentLoaded", loadMenu);
