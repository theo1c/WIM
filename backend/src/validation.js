// Server-side validation: data from the client is never trusted.
// These values must be identical to the ENUM in schema.sql and to frontend/src/constants.js.
export const LEVELS = ["low", "medium", "high"];
const NAME_MAX = 100;

// partial = true for PATCH (only the fields that were sent are checked)
export function validateItem(body, { partial = false } = {}) {
  const errors = [];
  const data = {};

  if (!partial || body.name !== undefined) {
    if (typeof body.name !== "string" || body.name.trim() === "") {
      errors.push("name is required");
    } else if (body.name.trim().length > NAME_MAX) {
      errors.push(`name has at most ${NAME_MAX} characters`);
    } else {
      data.name = body.name.trim();
    }
  }

  if (!partial || body.level !== undefined) {
    const l = body.level ?? "medium";
    if (!LEVELS.includes(l)) {
      errors.push(`level must be one of: ${LEVELS.join(", ")}`);
    } else {
      data.level = l;
    }
  }

  if (!partial || body.quantity !== undefined) {
    const q = body.quantity ?? 0;
    if (!Number.isInteger(q) || q < 0) {
      errors.push("quantity must be a whole number, 0 or more");
    } else {
      data.quantity = q;
    }
  }

  if (body.reordered !== undefined) {
    if (typeof body.reordered !== "boolean") {
      errors.push("reordered must be true or false");
    } else {
      data.reordered = body.reordered;
    }
  } else if (!partial) {
    data.reordered = false;
  }

  // null or missing means no category
  if (!partial || body.category_id !== undefined) {
    const c = body.category_id ?? null;
    if (c !== null && (!Number.isInteger(c) || c <= 0)) {
      errors.push("category_id must be a valid id or null");
    } else {
      data.category_id = c;
    }
  }

  return { errors, data };
}

// Ids from the address arrive as text; only positive whole numbers are accepted
export function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}
