import { authenticate } from "../shopify.server";

function getBackendUrl() {
  // eslint-disable-next-line no-undef
  return (process.env.BACKEND_URL || "http://localhost:5000").replace(/\/$/, "");
}

export const action = async ({ request }) => {
  const { shop, payload } = await authenticate.webhook(request);
  const attrs = Array.isArray(payload?.note_attributes) ? payload.note_attributes : [];
  const getAttr = (name) => attrs.find((a) => a.name === name)?.value || "";

  const sessionId = getAttr("_shopmatch_session");
  if (sessionId && payload?.id) {
    await fetch(`${getBackendUrl()}/api/analytics/order-attributed`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-shopify-shop-domain": shop,
      },
      body: JSON.stringify({
        sessionId,
        quizId: getAttr("_shopmatch_quiz") || null,
        landingPageId: getAttr("_shopmatch_lp") || null,
        orderId: String(payload.id),
        revenue: Number(payload.total_price || 0),
      }),
    }).catch(() => {});
  }

  return new Response();
};
