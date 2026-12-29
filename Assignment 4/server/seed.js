// Load MONGO_URI from .env so this standalone script can connect to Atlas
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Product = require("./models/Product");

// Your 8 products from Assignment 3's products.json
const products = [
  {
    slug: "mie-crossbody-bag",
    category: "new-arrivals",
    brand: "Fane",
    name: "Mie crossbody bag",
    price: 895,
    colors: [
      { name: "Chocolate Melange", hex: "#8b7765" },
      { name: "Black", hex: "#000000" },
    ],
    sizes: ["One Size"],
    image:
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?q=80&w=800&auto=format&fit=crop",
    altImage:
      "https://images.unsplash.com/photo-1594223274512-ad4803739b7c?q=80&w=800&auto=format&fit=crop",
    description:
      "Structured leather crossbody bag designed for everyday elegance. Features a top handle, adjustable shoulder strap, and sleek silver-tone hardware.",
  },
  {
    slug: "the-new-york-coat",
    category: "new-arrivals",
    brand: "The Curated",
    name: "The New York coat",
    price: 795,
    colors: [
      { name: "Chocolate Melange", hex: "#8b7765" },
      { name: "Black", hex: "#000000" },
    ],
    sizes: ["XS", "S", "M", "L", "XL"],
    image:
      "https://images.unsplash.com/photo-1539533113208-f6df8cc8b543?q=80&w=800&auto=format&fit=crop",
    altImage:
      "https://images.unsplash.com/photo-1544022613-e87ca75a784a?q=80&w=800&auto=format&fit=crop",
    description:
      "A long double-breasted overcoat cut for a clean, classic silhouette. Crafted from 90% merino wool and 10% cashmere with a structured collar and flap pockets.",
  },
  {
    slug: "the-classic-coat",
    category: "new-arrivals",
    brand: "The Curated",
    name: "The Classic coat",
    price: 720,
    colors: [
      { name: "Camel", hex: "#c19a6b" },
      { name: "Navy Blue", hex: "#1b2a4a" },
    ],
    sizes: ["S", "M", "L", "XL"],
    image:
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=800&auto=format&fit=crop",
    altImage:
      "https://images.unsplash.com/photo-1551028719-00167b16eac5?q=80&w=800&auto=format&fit=crop",
    description:
      "Timeless tailored coat featuring a relaxed fit, wide lapels, and a double-faced wool blend finish perfect for layering over knitwear.",
  },
  {
    slug: "the-classic-coat-noir",
    category: "new-arrivals",
    brand: "The Curated",
    name: "The Classic coat (Noir)",
    price: 720,
    colors: [
      { name: "Black", hex: "#000000" },
      { name: "Charcoal", hex: "#4a4a4a" },
    ],
    sizes: ["XS", "S", "M", "L"],
    image:
      "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?q=80&w=800&auto=format&fit=crop",
    altImage:
      "https://images.unsplash.com/photo-1520975954732-35dd22299614?q=80&w=800&auto=format&fit=crop",
    description:
      "An elevated black edition of The Classic coat. Designed with clean lines, deep side pockets, and a soft brushed wool-cashmere feel.",
  },
  {
    slug: "croissant-small-bag",
    category: "parisian-edit",
    brand: "Lemaire",
    name: "Croissant small bag",
    price: 1285,
    colors: [
      { name: "Espresso", hex: "#4e342e" },
      { name: "Yellow Ochre", hex: "#d4a017" },
    ],
    sizes: ["Small", "Medium"],
    image:
      "https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?q=80&w=800&auto=format&fit=crop",
    altImage:
      "https://images.unsplash.com/photo-1584916201218-f4242ceb4809?q=80&w=800&auto=format&fit=crop",
    description:
      "Iconic crescent-shaped bag crafted from supple nappa leather with knotted side straps and a zip-top closure.",
  },
  {
    slug: "fragola-pleated-maxi-skirt",
    category: "parisian-edit",
    brand: "Molli",
    name: "Fragola pleated maxi skirt",
    price: 700,
    colors: [
      { name: "Ivory", hex: "#f5f5dc" },
      { name: "Slate Blue", hex: "#6a7ba2" },
    ],
    sizes: ["IT 36", "IT 38", "IT 40", "IT 42"],
    image:
      "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?q=80&w=800&auto=format&fit=crop",
    altImage:
      "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?q=80&w=800&auto=format&fit=crop",
    description:
      "Gracefully pleated maxi skirt with fluid movement and a comfortable elasticated waistband. Ideal from desk to dinner.",
  },
  {
    slug: "neverfull-mm",
    category: "parisian-edit",
    brand: "Louis Vuitton",
    name: "Neverfull MM",
    price: 2100,
    colors: [
      { name: "Monogram Brown", hex: "#7b4b2a" },
      { name: "Cream", hex: "#eae0c8" },
    ],
    sizes: ["PM", "MM", "GM"],
    image:
      "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?q=80&w=800&auto=format&fit=crop",
    altImage:
      "https://images.unsplash.com/photo-1591561954557-26941169b49e?q=80&w=800&auto=format&fit=crop",
    description:
      "Spacious yet sleek tote bag featuring iconic coated canvas, natural leather trim, and side laces that cinch for a refined silhouette.",
  },
  {
    slug: "cloudy-monogram-shawl",
    category: "parisian-edit",
    brand: "Louis Vuitton",
    name: "Cloudy Monogram Shawl",
    price: 1100,
    colors: [
      { name: "Soft Grey", hex: "#b0b0b0" },
      { name: "Blue", hex: "#3b6ea5" },
    ],
    sizes: ["One Size"],
    image:
      "https://images.unsplash.com/photo-1603252109303-2751441dd157?q=80&w=800&auto=format&fit=crop",
    altImage:
      "https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?q=80&w=800&auto=format&fit=crop",
    description:
      "Luxuriously soft silk and wool blend shawl woven with a subtle tonal monogram pattern and delicate fringed edges.",
  },
];

// Clears old products and inserts the fresh seed list
async function runSeed() {
  await connectDB();
  await Product.deleteMany({}); // Avoid duplicate products if you run seed twice
  await Product.insertMany(products); // Insert all 8 products at once
  console.log(`Seeded ${products.length} products into MongoDB.`);
  await mongoose.connection.close(); // Close the DB connection so the script exits cleanly
}

runSeed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
