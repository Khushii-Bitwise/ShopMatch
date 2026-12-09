import { authenticate } from "../shopify.server";

function getBackendUrl() {
  // eslint-disable-next-line no-undef
  return (process.env.BACKEND_URL || "http://localhost:5000").replace(/\/$/, "");
}

export const action = async ({ request }) => {
  const { shop, payload } = await authenticate.webhook(request);
  const orderId = payload?.order_id || payload?.id;
  if (orderId) {
    await fetch(`${getBackendUrl()}/api/analytics/order-status`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-shopify-shop-domain": shop,
      },
      body: JSON.stringify({
        orderId: String(orderId),
        status: "refunded",
      }),
    }).catch(() => {});
  }

  return new Response();
};
