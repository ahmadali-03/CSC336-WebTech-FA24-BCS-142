const products = [
  "Wireless Mouse",
  "Mechanical Keyboard",
  "USB-C Hub",
  "Laptop Stand",
  "Noise-Cancelling Headphones",
  "27-Inch Monitor",
  "Webcam 1080p",
  "External SSD 1TB",
  "Desk Lamp",
  "Ergonomic Chair",
];

const searchInput = document.getElementById("search-input");
const clearBtn = document.getElementById("clear-btn");
const resultCount = document.getElementById("result-count");
const productList = document.getElementById("product-list");

function renderProducts(items) {
  productList.innerHTML = "";
  resultCount.textContent = `Showing ${items.length} of ${products.length} products`;

  if (items.length === 0) {
    const emptyItem = document.createElement("li");
    emptyItem.textContent = "No matching products found.";
    emptyItem.className = "empty-msg";
    productList.appendChild(emptyItem);
    return;
  }

  items.forEach((product) => {
    const li = document.createElement("li");
    li.textContent = product;
    productList.appendChild(li);
  });
}

function handleSearch() {
  const query = searchInput.value.trim().toLowerCase();
  clearBtn.hidden = query.length === 0;

  const filtered = products.filter((product) =>
    product.toLowerCase().includes(query),
  );
  renderProducts(filtered);
}

renderProducts(products);
searchInput.addEventListener("input", handleSearch);

clearBtn.addEventListener("click", () => {
  searchInput.value = "";
  handleSearch();
  searchInput.focus();
});
