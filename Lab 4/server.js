const express = require("express");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.static(path.join(__dirname, "public")));

const products = [
  { id: 1, name: "Wireless Mouse", category: "Accessories", price: 24.99 },
  { id: 2, name: "Mechanical Keyboard", category: "Accessories", price: 79.5 },
  { id: 3, name: "USB-C Hub", category: "Adapters", price: 34.0 },
  { id: 4, name: "27-Inch Monitor", category: "Displays", price: 249.99 },
  {
    id: 5,
    name: "Noise-Cancelling Headphones",
    category: "Audio",
    price: 129.0,
  },
  { id: 6, name: "External SSD 1TB", category: "Storage", price: 89.99 },
];

// Single required API route: GET /api/products
app.get("/api/products", (req, res) => {
  res.status(200).json(products);
});

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
