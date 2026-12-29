import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { authenticate } from "../shopify.server";
import { renderLandingPageHtml } from "../../backend/services/landingPageRenderer";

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

  if (subpath === "assets/landing-page.css" || subpath === "assets/landing-page.js") {
    const file = subpath === "assets/landing-page.css" ? "landing-page.css" : "landing-page.js";
    const contentType = file.endsWith(".css")
      ? "text/css; charset=utf-8"
      : "application/javascript; charset=utf-8";
    try {
      const body = readFileSync(
        resolve(process.cwd(), "extensions", "shopmatch-assistant", "assets", file),
        "utf-8"
      );
      return new Response(body, {
        status: 200,
        headers: { "Content-Type": contentType, "Cache-Control": "public, max-age=300" },
      });
    } catch {
      return new Response("Not found", { status: 404 });
    }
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

  if (subpath === "storefront-settings") {
    const res = await fetch(`${getBackendUrl()}/api/storefront-settings`, {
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
      return new Response(
        `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>Page Not Available</title><style>body{margin:0;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background:#f8fafc;color:#0f172a;display:flex;align-items:center;justify-content:center;min-height:100vh;padding:24px;text-align:center}.card{background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:32px 24px;max-width:420px;box-shadow:0 4px 16px rgba(15,23,42,.05)}h1{margin:0 0 8px;font-size:20px}p{margin:0 0 20px;color:#475569;font-size:14px}a{display:inline-block;background:#111827;color:#fff;text-decoration:none;padding:10px 18px;border-radius:10px;font-size:14px;font-weight:600}</style></head><body><div class="card"><h1>This page is not available</h1><p>This campaign page may have ended or is currently inactive.</p><a href="/">Visit Store</a></div></body></html>`,
        {
          status: 404,
          headers: { "Content-Type": "text/html; charset=utf-8" },
        }
      );
    }
    return new Response(renderLandingPageHtml({ page: data.landingPage, shop }), {
      status: 200,
      headers: { "Content-Type": "application/liquid; charset=utf-8" },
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

  if (subpath === "track") {
    try {
      const rawBody = await request.text();
      if (rawBody.length > 16384) {
        return new Response(null, { status: 204 });
      }
      const body = JSON.parse(rawBody || "{}");
      await fetch(`${getBackendUrl()}/api/analytics/track`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-shopify-shop-domain": shop,
          "user-agent": request.headers.get("user-agent") || "",
        },
        body: JSON.stringify(body),
      }).catch(() => {});
    } catch {
      // Never throw to storefront
    }
    return new Response(null, { status: 204 });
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
