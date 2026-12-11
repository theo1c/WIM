// All HTTP requests live here; components never call fetch directly.
export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001";

const TOKEN_KEY = "weldstock_token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

// AuthProvider registers a sign-out function here, called on a 401
let onUnauthorized = () => {};
export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn;
}

// Shared function: sends JSON and throws if the response is not 2xx
async function request(path, options = {}) {
  const token = getToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  if (!res.ok) {
    // our own API answers with { error: "..." }
    const body = await res.json().catch(() => ({}));
    // Expired or invalid token on a protected route: sign the user out
    if (res.status === 401 && token && !path.startsWith("/auth/")) {
      onUnauthorized();
    }
    throw new Error(body.error || `Server error: ${res.status}`);
  }
  // 204 No Content has no body
  return res.status === 204 ? null : res.json();
}

// Authentication
export function login(email, parola) {
  return request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, parola }),
  });
}

export function register(nume, email, parola) {
  return request("/auth/register", {
    method: "POST",
    body: JSON.stringify({ nume, email, parola }),
  });
}

export function fetchMe() {
  return request("/auth/me");
}

// Items: unchanged from Stage 10 (the token is added automatically)
export function fetchItems() {
  return request("/items");
}

export function fetchItem(id) {
  return request(`/items/${id}`);
}

export function createItem(item) {
  return request("/items", { method: "POST", body: JSON.stringify(item) });
}

export function updateItem(id, changes) {
  return request(`/items/${id}`, {
    method: "PATCH",
    body: JSON.stringify(changes),
  });
}

export function deleteItem(id) {
  return request(`/items/${id}`, { method: "DELETE" });
}

export function fetchCategories() {
  return request("/categories");
}
