export function renderLandingPageHtml({ page, shop }) {
  const storeName =
    String(shop || "")
      .replace(/\.myshopify\.com$/i, "")
      .replace(/-/g, " ") || "Store";

  const configJson = JSON.stringify({
    storeName,
    page: {
      title: page.title || "",
      headline: page.headline || "",
      subheadline: page.subheadline || "",
      offerText: page.offerText || "",
      trustText: page.trustText || "",
      heroImageUrl: page.heroImageUrl || "",
    },
    quiz: page.quizId || {},
    shop: shop || "",
    pageId: String(page._id || ""),
    pageSlug: String(page.slug || ""),
  }).replace(/</g, "\\u003c");

  return `<link rel="stylesheet" href="/apps/shopmatch/assets/landing-page.css" />
<section id="sm-lp-root"></section>
<script type="application/json" id="sm-lp-config">${configJson}</script>
<script src="/apps/shopmatch/assets/landing-page.js" defer></script>`;
}
