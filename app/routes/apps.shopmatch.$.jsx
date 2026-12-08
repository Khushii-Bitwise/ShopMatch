import { authenticate } from "../shopify.server";

function getBackendUrl() {
  // eslint-disable-next-line no-undef
  return (process.env.BACKEND_URL || "http://localhost:5000").replace(/\/$/, "");
}

export const loader = async ({ request, params }) => {
  const { session } = await authenticate.public.appProxy(request);
  const url = new URL(request.url);
  const shop = session?.shop || url.searchParams.get("shop") || "";
  const subpath = params["*"] || "";

  if (!shop) {
    return Response.json({ ok: false, error: "Shop is required" }, { status: 400 });
  }

  if (subpath === "quizzes") {
    const res = await fetch(`${getBackendUrl()}/api/quizzes?activeOnly=true`, {
      headers: { "x-shopify-shop-domain": shop },
    });
    const data = await res.json().catch(() => ({ ok: false, error: "Invalid backend response" }));
    return Response.json(data, { status: res.status });
  }

  if (subpath === "bundles") {
    const res = await fetch(`${getBackendUrl()}/api/bundles?activeOnly=true`, {
      headers: { "x-shopify-shop-domain": shop },
    });
    const data = await res.json().catch(() => ({ ok: false, error: "Invalid backend response" }));
    return Response.json(data, { status: res.status });
  }

  return Response.json({ ok: false, error: "Unknown proxy endpoint" }, { status: 404 });
};

export const action = async ({ request, params }) => {
  const { session } = await authenticate.public.appProxy(request);
  const url = new URL(request.url);
  const shop = session?.shop || url.searchParams.get("shop") || "";
  const subpath = params["*"] || "";

  if (!shop) {
    return Response.json({ ok: false, error: "Shop is required" }, { status: 400 });
  }

  if (subpath === "match") {
    const body = await request.json().catch(() => ({}));
    const res = await fetch(`${getBackendUrl()}/api/match`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-shopify-shop-domain": shop,
      },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({ ok: false, error: "Invalid backend response" }));
    return Response.json(data, { status: res.status });
  }

  return Response.json({ ok: false, error: "Unknown proxy endpoint" }, { status: 404 });
};
