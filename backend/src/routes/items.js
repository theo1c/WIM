import { Router } from "express";
import { parseId, validateItem } from "../validation.js";

const router = Router();

// Stage 9: data lives in memory and is lost on restart (Stage 10 moves it to MariaDB)
let items = [
  { id: 1, name: "E6013 electrodes 2.5 mm", reordered: false, level: "low", category: "Electrodes", quantity: 2 },
  { id: 2, name: "ER70S-6 MIG wire 0.8 mm", reordered: true, level: "medium", category: "Wire", quantity: 4 },
  { id: 3, name: "Corgon cylinder 18 L", reordered: false, level: "high", category: "Gas cylinders", quantity: 6 },
];
let nextId = 4;

// Validates :id and finds the item, or answers with 400 / 404
function findIndex(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Invalid id" });
    return -1;
  }
  const index = items.findIndex((i) => i.id === id);
  if (index === -1) {
    res.status(404).json({ error: "Item not found" });
  }
  return index;
}

// GET /items
router.get("/", (req, res) => {
  res.json(items);
});

// GET /items/:id
router.get("/:id", (req, res) => {
  const index = findIndex(req, res);
  if (index === -1) return;
  res.json(items[index]);
});

// POST /items
router.post("/", (req, res) => {
  const { errors, data } = validateItem(req.body ?? {});
  if (errors.length > 0) {
    return res.status(400).json({ error: errors.join("; ") });
  }
  const item = { id: nextId++, ...data };
  items.push(item);
  res.status(201).json(item);
});

// PATCH /items/:id (partial update)
router.patch("/:id", (req, res) => {
  const index = findIndex(req, res);
  if (index === -1) return;
  const { errors, data } = validateItem(req.body ?? {}, { partial: true });
  if (errors.length > 0) {
    return res.status(400).json({ error: errors.join("; ") });
  }
  items[index] = { ...items[index], ...data };
  res.json(items[index]);
});

// DELETE /items/:id
router.delete("/:id", (req, res) => {
  const index = findIndex(req, res);
  if (index === -1) return;
  items.splice(index, 1);
  res.status(204).end();
});

export default router;
