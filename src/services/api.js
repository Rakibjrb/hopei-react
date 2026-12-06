const API_BASE_URL = "https://fakestoreapi.com";

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function request(path, { signal } = {}) {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      signal,
      headers: { Accept: "application/json" },
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new ApiError(
      "We could not reach the store. Check your connection and try again.",
      0,
    );
  }

  if (!response.ok) {
    throw new ApiError(
      response.status === 404
        ? "That product could not be found."
        : "Something went wrong while loading store data.",
      response.status,
    );
  }

  return response.json();
}

export function getProducts({ signal } = {}) {
  return request("/products", { signal });
}

export function getProduct(id, { signal } = {}) {
  return request(`/products/${id}`, { signal });
}

export function getCategories({ signal } = {}) {
  return request("/products/categories", { signal });
}

export function getProductsByCategory(category, { signal } = {}) {
  return request(`/products/category/${encodeURIComponent(category)}`, {
    signal,
  });
}
