require("dotenv").config();

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const morgan = require("morgan");
const { authRequired } = require("@myplatform/shared");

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

app.get("/health", (_req, res) => res.json({ ok: true, service: "dashboard" }));

app.get("/dashboard-data", authRequired, (req, res) => {
  res.json({
    user: req.user,
    totalUsers: 1284,
    revenue: 93210,
    orders: 421
  });
});

app.use((err, _req, res, _next) => {
  // eslint-disable-next-line no-console
  console.error(err);
  res.status(500).json({ message: "Server error" });
});

const port = Number(process.env.PORT || 5001);
app.listen(port, "0.0.0.0", () => {
  // eslint-disable-next-line no-console
  console.log(`dashboard-service listening on ${port}`);
});

