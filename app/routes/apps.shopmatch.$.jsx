import { authenticate } from "../shopify.server";
import { renderLandingPageHtml } from "../landingPageRenderer.server";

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

  if (subpath.startsWith("lp/")) {
    const slug = subpath.slice(3).trim();
    const res = await fetch(
      `${getBackendUrl()}/api/landing-pages/slug/${encodeURIComponent(slug)}`,
      { headers: { "x-shopify-shop-domain": shop } }
    );
    const data = await res.json().catch(() => ({ ok: false }));
    if (!res.ok || !data.ok || !data.landingPage) {
      return new Response("<h1>Campaign page not found or inactive</h1>", {
        status: 404,
        headers: { "Content-Type": "text/html; charset=utf-8" },
      });
    }
    return new Response(renderLandingPageHtml({ page: data.landingPage, shop }), {
      status: 200,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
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

  if (subpath === "lp-track") {
    const body = await request.json().catch(() => ({}));
    const res = await fetch(`${getBackendUrl()}/api/landing-pages/track`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-shopify-shop-domain": shop,
      },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({ ok: false }));
    return Response.json(data, { status: res.status });
  }

  if (subpath === "track") {
    const body = await request.json().catch(() => ({}));
    const res = await fetch(`${getBackendUrl()}/api/analytics/track`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-shopify-shop-domain": shop,
      },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({ ok: false }));
    return Response.json(data, { status: res.status });
  }

  return Response.json({ ok: false, error: "Unknown proxy endpoint" }, { status: 404 });
};
