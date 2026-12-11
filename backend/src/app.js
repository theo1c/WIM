import express from "express";
import cors from "cors";
import itemsRouter from "./routes/items.js";
import categoriesRouter from "./routes/categories.js";
import authRouter from "./routes/auth.js";
import { requireAuth } from "./middleware/auth.js";

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN || "http://localhost:5173" }));
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/auth", authRouter);

// Everything under /items requires a valid token
app.use("/items", requireAuth, itemsRouter);
app.use("/categories", categoriesRouter);

app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.use((err, req, res, next) => {
  // Invalid foreign key, for example a category_id that does not exist
  if (err.code === "ER_NO_REFERENCED_ROW_2") {
    return res.status(400).json({ error: "Category does not exist" });
  }
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({ error: status === 500 ? "Internal error" : err.message });
});

export default app;
