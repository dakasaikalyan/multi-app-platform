require("dotenv").config();

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const morgan = require("morgan");
const mongoose = require("mongoose");
const { authRequired } = require("@myplatform/shared");
const { connectDb } = require("./db");
const Product = require("./models/Product");

const app = express();
app.use(morgan("dev"));
app.use(express.json());
app.use(cookieParser());

const allowedOrigins = [
  "http://app.myplatform.local:3000",
  "http://dashboard.myplatform.local:3001",
  "http://store.myplatform.local:3002",
  "http://localhost:3000",
  "http://localhost:3001",
  "http://localhost:3002"
];

app.use(
  cors({
    origin(origin, cb) {
      if (!origin) return cb(null, true);
      if (allowedOrigins.includes(origin)) return cb(null, true);
      return cb(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true
  })
);

app.get("/health", (_req, res) => res.json({ ok: true, service: "store" }));

app.get("/products", authRequired, async (_req, res) => {
  const products = await Product.find().sort({ createdAt: -1 }).lean();
  res.json({ products });
});

app.get("/products/:id", authRequired, async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) return res.status(400).json({ message: "Invalid product id" });
  const product = await Product.findById(id).lean();
  if (!product) return res.status(404).json({ message: "Not found" });
  res.json({ product });
});

app.post("/cart", authRequired, async (req, res) => {
  const { items } = req.body ?? {};
  res.json({ message: "Added to cart (mock)", user: req.user, items: Array.isArray(items) ? items : [] });
});

app.use((err, _req, res, _next) => {
  // eslint-disable-next-line no-console
  console.error(err);
  res.status(500).json({ message: "Server error" });
});

const port = Number(process.env.PORT || 5002);

connectDb()
  .then(() => {
    app.listen(port, "0.0.0.0", () => {
      // eslint-disable-next-line no-console
      console.log(`store-service listening on ${port}`);
    });
  })
  .catch((err) => {
    // eslint-disable-next-line no-console
    console.error("Failed to connect DB", err);
    process.exit(1);
  });

