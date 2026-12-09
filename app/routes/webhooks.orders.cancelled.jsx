import { authenticate } from "../shopify.server";

function getBackendUrl() {
  // eslint-disable-next-line no-undef
  return (process.env.BACKEND_URL || "http://localhost:5000").replace(/\/$/, "");
}

export const action = async ({ request }) => {
  const { shop, payload } = await authenticate.webhook(request);
  if (payload?.id) {
    await fetch(`${getBackendUrl()}/api/analytics/order-status`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-shopify-shop-domain": shop,
      },
      body: JSON.stringify({
        orderId: String(payload.id),
        status: "cancelled",
      }),
    }).catch(() => {});
  }

  return new Response();
};
