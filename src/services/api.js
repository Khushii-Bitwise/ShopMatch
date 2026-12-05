export function createApiClient({ backendUrl, shop }) {
  const baseUrl = (backendUrl || "http://localhost:5000").replace(/\/$/, "");

  async function request(path, options = {}) {
    const response = await fetch(`${baseUrl}/api${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        "x-shopify-shop-domain": shop || "",
        ...(options.headers || {}),
      },
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.ok === false) {
      throw new Error(data.error || `Request failed (${response.status})`);
    }
    return data;
  }

  return {
    getProducts: ({ page = 1, limit = 25, search = "" } = {}) => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
      });
      if (search.trim()) {
        params.set("search", search.trim());
      }
      return request(`/products?${params.toString()}`);
    },
    updateProductMetadata: (id, payload) =>
      request(`/products/${id}/metadata`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      }),
    getQuizzes: () => request("/quizzes"),
    getQuiz: (id) => request(`/quizzes/${id}`),
    createQuiz: (payload) =>
      request("/quizzes", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    updateQuiz: (id, payload) =>
      request(`/quizzes/${id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      }),
    deleteQuiz: (id) =>
      request(`/quizzes/${id}`, {
        method: "DELETE",
      }),
    matchProducts: (payload) =>
      request("/match", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
  };
}
