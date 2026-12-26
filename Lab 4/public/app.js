const statusEl = document.getElementById("status");
const productList = document.getElementById("product-list");

async function loadProducts() {
  try {
    const response = await fetch("/api/products");
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const products = await response.json();
    statusEl.textContent = `Showing ${products.length} products:`;

    products.forEach((product) => {
      const li = document.createElement("li");
      li.innerHTML = `
        <span><strong>${product.name}</strong> (${product.category})</span>
        <span>$${product.price.toFixed(2)}</span>
      `;
      productList.appendChild(li);
    });
  } catch (error) {
    statusEl.textContent = `Failed to load products: ${error.message}`;
    statusEl.className = "error";
  }
}

loadProducts();
