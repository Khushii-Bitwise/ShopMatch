import { authenticate } from "../shopify.server";
import { syncBundleDiscountsToShopify } from "../../backend/services/bundleDiscountSync";

function getBackendUrl() {
  // eslint-disable-next-line no-undef
  return (process.env.BACKEND_URL || "http://localhost:5000").replace(/\/$/, "");
}

async function forwardToBackend(request, params) {
  const { admin, session } = await authenticate.admin(request);
  const url = new URL(request.url);
  const subpath = params["*"] || "";
  const targetUrl = `${getBackendUrl()}/api/${subpath}${url.search}`;

  const headers = {
    "x-shopify-shop-domain": session.shop,
  };

  const fetchOptions = {
    method: request.method,
    headers,
  };

  if (request.method !== "GET" && request.method !== "HEAD") {
    const bodyText = await request.text();
    if (bodyText) {
      headers["Content-Type"] = "application/json";
      fetchOptions.body = bodyText;
    }
  }

  const res = await fetch(targetUrl, fetchOptions);
  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("text/csv")) {
    const csvText = await res.text();
    return new Response(csvText, {
      status: res.status,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="shopmatch-analytics.csv"',
      },
    });
  }
  const data = await res.json().catch(() => ({ ok: false, error: "Invalid backend response" }));
  if (res.ok && request.method !== "GET" && subpath.startsWith("bundles")) {
    await syncBundleDiscountsToShopify(admin, session.shop, getBackendUrl());
  }
  return Response.json(data, { status: res.status });
}

export const loader = async ({ request, params }) => {
  return forwardToBackend(request, params);
};

export const action = async ({ request, params }) => {
  return forwardToBackend(request, params);
};
