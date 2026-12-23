export function createApiClient({ shop } = {}) {
  async function request(path, options = {}) {
    const response = await fetch(`/app/api${path}`, {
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
    getProduct: (id) => request(`/products/${id}`),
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
    getBundles: () => request("/bundles"),
    createBundle: (payload) =>
      request("/bundles", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    updateBundle: (id, payload) =>
      request(`/bundles/${id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      }),
    deleteBundle: (id) =>
      request(`/bundles/${id}`, {
        method: "DELETE",
      }),
    getLandingPages: () => request("/landing-pages"),
    createLandingPage: (payload) =>
      request("/landing-pages", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    updateLandingPage: (id, payload) =>
      request(`/landing-pages/${id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      }),
    deleteLandingPage: (id) =>
      request(`/landing-pages/${id}`, {
        method: "DELETE",
      }),
    getAnalyticsSummary: (days = "30", startDate = "", endDate = "") => {
      const params = new URLSearchParams({ days });
      if (days === "custom" && startDate) params.set("startDate", startDate);
      if (days === "custom" && endDate) params.set("endDate", endDate);
      return request(`/analytics/summary?${params.toString()}`);
    },
    seedDemoAnalytics: () => request("/analytics/seed-demo", { method: "POST" }),
    clearDemoAnalytics: () => request("/analytics/clear-demo", { method: "POST" }),
    getStorefrontSettings: () => request("/storefront-settings"),
    updateStorefrontSettings: (settings) =>
      request("/storefront-settings", {
        method: "PUT",
        body: JSON.stringify({ settings }),
      }),
    resetStorefrontSettings: () =>
      request("/storefront-settings/reset", { method: "POST" }),
  };
}
