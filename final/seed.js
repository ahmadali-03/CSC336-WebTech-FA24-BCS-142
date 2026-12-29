require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("./models/Product");

// 10 products for roll 142 (P = 10)
// Product #3 stock=0 → tests "Out of stock"
// Product #10 price 1800 < T=4200 → tests "Add Rs. X more for free shipping"
// Product #10 stock=3 < Q=5 → tests max(stock) limit
const products = [
  {
    name: "Mie crossbody bag",
    price: 8950,
    category: "bags",
    image:
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?q=80&w=800&auto=format&fit=crop",
    description:
      "Structured leather crossbody bag for everyday elegance. Top handle, adjustable strap, silver-tone hardware.",
    stock: 10,
  },
  {
    name: "The New York coat",
    price: 7950,
    category: "coats",
    image:
      "https://images.unsplash.com/photo-1539533113208-f6df8cc8b543?q=80&w=800&auto=format&fit=crop",
    description:
      "Long double-breasted overcoat with a clean classic silhouette. Structured collar and flap pockets.",
    stock: 5,
  },
  {
    name: "The Classic coat",
    price: 7200,
    category: "coats",
    image:
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=800&auto=format&fit=crop",
    description:
      "Timeless tailored coat with relaxed fit, wide lapels and double-faced wool blend finish.",
    stock: 0,
  },
  {
    name: "The Classic coat (Noir)",
    price: 7200,
    category: "coats",
    image:
      "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?q=80&w=800&auto=format&fit=crop",
    description:
      "Elevated black edition of The Classic coat. Clean lines, deep pockets, brushed wool-cashmere feel.",
    stock: 10,
  },
  {
    name: "Croissant small bag",
    price: 12850,
    category: "bags",
    image:
      "https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?q=80&w=800&auto=format&fit=crop",
    description:
      "Iconic crescent-shaped bag in supple nappa leather with knotted side straps and zip-top closure.",
    stock: 10,
  },
  {
    name: "Fragola pleated maxi skirt",
    price: 7000,
    category: "skirts",
    image:
      "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?q=80&w=800&auto=format&fit=crop",
    description:
      "Gracefully pleated maxi skirt with fluid movement and elasticated waistband. Desk to dinner ready.",
    stock: 10,
  },
  {
    name: "Neverfull MM",
    price: 21000,
    category: "bags",
    image:
      "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?q=80&w=800&auto=format&fit=crop",
    description:
      "Spacious tote in iconic coated canvas with natural leather trim and cinching side laces.",
    stock: 10,
  },
  {
    name: "Cloudy Monogram Shawl",
    price: 11000,
    category: "accessories",
    image:
      "https://images.unsplash.com/photo-1603252109303-2751441dd157?q=80&w=800&auto=format&fit=crop",
    description:
      "Silk and wool blend shawl with subtle tonal monogram pattern and fringed edges.",
    stock: 10,
  },
  {
    name: "Pleated midi skirt",
    price: 4500,
    category: "skirts",
    image:
      "https://images.unsplash.com/photo-1577900232427-18219b9166a0?q=80&w=800&auto=format&fit=crop",
    description:
      "Elegant midi skirt with vertical pleating for a flattering drape. Elastic waistband, work or weekend.",
    stock: 10,
  },
  {
    name: "Leather card holder",
    price: 1800,
    category: "accessories",
    image:
      "https://images.unsplash.com/photo-1627123424574-724758594e93?q=80&w=800&auto=format&fit=crop",
    description:
      "Compact leather card holder with multiple slots and central compartment. Slim enough for any pocket.",
    stock: 3,
  },
];

// Safe to run multiple times — deletes all products first, then inserts fresh 10
(async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    await Product.deleteMany({});
    await Product.insertMany(products);
    console.log(`Seeded ${products.length} products`);

    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error("Seed error:", err.message);
    process.exit(1);
  }
})();
