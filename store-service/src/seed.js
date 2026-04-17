require("dotenv").config();

const { connectDb } = require("./db");
const Product = require("./models/Product");

const seedProducts = [
  { name: "Wireless Mouse", price: 29.99, description: "Ergonomic wireless mouse with long battery life." },
  { name: "Mechanical Keyboard", price: 89.0, description: "Tactile mechanical keyboard with backlight." },
  { name: "USB-C Hub", price: 39.5, description: "7-in-1 USB-C hub for laptops and tablets." },
  { name: "Noise Cancelling Headphones", price: 149.99, description: "Over-ear headphones with active noise cancellation." },
  { name: "4K Monitor", price: 299.99, description: "27-inch 4K UHD monitor with vivid colors." }
];

async function seed() {
  await connectDb();

  const count = await Product.countDocuments();
  if (count > 0) {
    // eslint-disable-next-line no-console
    console.log("Products already exist, skipping seed");
    return;
  }

  await Product.insertMany(seedProducts);
  // eslint-disable-next-line no-console
  console.log(`Seeded ${seedProducts.length} products`);
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    // eslint-disable-next-line no-console
    console.error(err);
    process.exit(1);
  });

