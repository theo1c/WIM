import { Router } from "express";
import { pool } from "../db.js";
import { parseId, validateItem } from "../validation.js";

const router = Router();

// Ownership rule: every query filters by req.user.id,
// that is by the id from the token, never by a user_id sent by the client.

// JOIN with categories, so the response also contains the category name
const SELECT_ITEM = `
  SELECT i.id, i.name, i.reordered, i.level, i.quantity, i.category_id,
         c.name AS category_name, i.created_at
  FROM items i
  LEFT JOIN categories c ON c.id = i.category_id
`;

// MariaDB returns BOOLEAN as 0 or 1
function mapItem(row) {
  return { ...row, reordered: Boolean(row.reordered) };
}

async function getItem(id, userId) {
  const [rows] = await pool.query(
    `${SELECT_ITEM} WHERE i.id = ? AND i.user_id = ?`,
    [id, userId]
  );
  return rows.length ? mapItem(rows[0]) : null;
}

// Validates :id and loads the item, or answers with 400 / 404
async function loadItem(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Invalid id" });
    return null;
  }
  const item = await getItem(id, req.user.id);
  if (!item) {
    res.status(404).json({ error: "Item not found" });
    return null;
  }
  return item;
}

// GET /items
router.get("/", async (req, res) => {
  const [rows] = await pool.query(
    `${SELECT_ITEM} WHERE i.user_id = ? ORDER BY i.reordered ASC, i.created_at DESC, i.id DESC`,
    [req.user.id]
  );
  res.json(rows.map(mapItem));
});

// GET /items/:id
router.get("/:id", async (req, res) => {
  const item = await loadItem(req, res);
  if (item) res.json(item);
});

// POST /items
router.post("/", async (req, res) => {
  const { errors, data } = validateItem(req.body ?? {});
  if (errors.length > 0) {
    return res.status(400).json({ error: errors.join("; ") });
  }
  // The question marks keep the data out of the SQL text: no SQL injection
  const [result] = await pool.query(
    `INSERT INTO items (user_id, category_id, name, reordered, level, quantity)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [req.user.id, data.category_id, data.name, data.reordered, data.level, data.quantity]
  );
  res.status(201).json(await getItem(result.insertId, req.user.id));
});

// PATCH /items/:id (partial update)
router.patch("/:id", async (req, res) => {
  const item = await loadItem(req, res);
  if (!item) return;
  const { errors, data } = validateItem(req.body ?? {}, { partial: true });
  if (errors.length > 0) {
    return res.status(400).json({ error: errors.join("; ") });
  }
  const columns = Object.keys(data); // only the fields accepted by validateItem
  if (columns.length === 0) {
    return res.status(400).json({ error: "Nothing to update" });
  }
  const set = columns.map((col) => `${col} = ?`).join(", ");
  await pool.query(
    `UPDATE items SET ${set} WHERE id = ? AND user_id = ?`,
    [...columns.map((col) => data[col]), item.id, req.user.id]
  );
  res.json(await getItem(item.id, req.user.id));
});

// DELETE /items/:id
router.delete("/:id", async (req, res) => {
  const item = await loadItem(req, res);
  if (!item) return;
  await pool.query("DELETE FROM items WHERE id = ? AND user_id = ?", [
    item.id,
    req.user.id,
  ]);
  res.status(204).end();
});

export default router;
