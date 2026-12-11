// Fixed values and their labels, in a single place.
// These must be identical to the ENUM in schema.sql and to backend/src/validation.js.
export const LEVELS = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
];

export const LEVEL_LABELS = Object.fromEntries(
  LEVELS.map((l) => [l.value, l.label])
);

// Categories now come from the database (GET /categories); only the unit
// shown next to the quantity stays here, keyed by the category name.
export const UNITS = {
  Electrodes: "packs",
  Wire: "spools",
  Nozzles: "packs",
  "Gas cylinders": "cylinders",
};
