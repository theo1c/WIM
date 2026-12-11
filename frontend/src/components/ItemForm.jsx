import { useState } from "react";
import { LEVELS } from "../constants.js";
import styles from "./ItemForm.module.css";

const NAME_MAX = 100;
const EMPTY = { name: "", level: "medium", category_id: null, quantity: "", reordered: false };

// Used both for adding (inventory page) and for editing (detail page).
export default function ItemForm({
  categories = [],
  initial = EMPTY,
  onSubmit,
  submitLabel = "Add item",
  resetAfterSave = true,
  showStatus = false,
}) {
  const [name, setName] = useState(initial.name);
  const [level, setLevel] = useState(initial.level);
  const [categoryId, setCategoryId] = useState(initial.category_id);
  const [quantity, setQuantity] = useState(String(initial.quantity));
  const [reordered, setReordered] = useState(initial.reordered);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  function validate() {
    const n = name.trim();
    if (n === "") return "Name is required.";
    if (n.length > NAME_MAX) return `Name has at most ${NAME_MAX} characters.`;
    if (quantity.trim() === "") return "Quantity is required.";
    const q = Number(quantity);
    if (!Number.isInteger(q) || q < 0) {
      return "Quantity must be a whole number, 0 or more.";
    }
    return "";
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const message = validate();
    if (message) {
      setError(message);
      return;
    }
    setError("");
    setSending(true);
    try {
      await onSubmit({
        name: name.trim(),
        level,
        category_id: categoryId,
        quantity: Number(quantity),
        reordered,
      });
      if (resetAfterSave) {
        setName(EMPTY.name);
        setLevel(EMPTY.level);
        setCategoryId(EMPTY.category_id);
        setQuantity(EMPTY.quantity);
        setReordered(EMPTY.reordered);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate data-testid="form">
      <label>
        Name
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="E.g. E6013 electrodes 2.5 mm"
          maxLength={NAME_MAX}
          aria-invalid={Boolean(error)}
          data-testid="form-title"
        />
      </label>
      <label>
        Stock level
        <select
          value={level}
          onChange={(e) => setLevel(e.target.value)}
          data-testid="form-level"
        >
          {LEVELS.map((l) => (
            <option key={l.value} value={l.value}>
              {l.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Category
        {/* values in a select are text; they are converted back to a number or null */}
        <select
          value={categoryId ?? ""}
          onChange={(e) =>
            setCategoryId(e.target.value === "" ? null : Number(e.target.value))
          }
          data-testid="form-category_id"
        >
          <option value="">No category</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Quantity
        <input
          type="number"
          min="0"
          step="1"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          placeholder="E.g. 5"
          data-testid="form-quantity"
        />
      </label>
      {showStatus && (
        <label className={styles.checkbox}>
          <input
            type="checkbox"
            checked={reordered}
            onChange={(e) => setReordered(e.target.checked)}
            data-testid="form-reordered"
          />
          Reordered
        </label>
      )}
      {error && (
        <p className="error" data-testid="form-error">
          {error}
        </p>
      )}
      <button type="submit" className="btn" disabled={sending} data-testid="form-submit">
        {sending ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}
