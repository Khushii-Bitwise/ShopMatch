import { useState } from "react";
import { useIsMobile } from "../../hooks/useIsMobile";
import { formatMoney } from "../../utils/helpers";

const SOURCE_LABELS = {
  facebook: "Facebook",
  instagram: "Instagram",
  google_ads: "Google Ads",
  tiktok: "TikTok",
  email: "Email",
  other: "Other",
};

export default function LandingPageList({ landingPages, shop, onEdit, onDelete, onCreateNew }) {
  const isMobile = useIsMobile();
  const [copiedId, setCopiedId] = useState(null);

  function getCampaignUrl(page, withUtm = true) {
    const base = shop
      ? `https://${shop}/apps/shopmatch/lp/${page.slug}`
      : `/apps/shopmatch/lp/${page.slug}`;
    if (!withUtm) return base;
    const params = new URLSearchParams({
      utm_source: page.campaignSource || "campaign",
      utm_medium: "paid",
      utm_campaign: page.slug || "shopmatch",
    });
    return `${base}?${params.toString()}`;
  }

  function formatConversion(page) {
    const views = Number(page.views || 0);
    const atc = Number(page.addToCarts || 0);
    if (!views) return "0%";
    return `${Math.round((atc / views) * 100)}%`;
  }

  function handleCopy(page) {
    const url = getCampaignUrl(page, true);
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    if (typeof window !== "undefined" && window.shopify?.toast?.show) {
      window.shopify.toast.show("Ad URL copied to clipboard");
    }
    setCopiedId(page._id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  return (
    <s-section heading="Your Campaign Landing Pages">
      {!landingPages.length ? (
        <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
          <s-stack direction="block" gap="base">
            <s-paragraph>
              No marketing landing pages created yet. Create dedicated interactive landing pages for Facebook, Instagram, and Google Ads traffic.
            </s-paragraph>
            <s-box>
              <s-button variant="primary" onClick={onCreateNew}>
                Create First Landing Page
              </s-button>
            </s-box>
          </s-stack>
        </s-box>
      ) : isMobile ? (
        <s-stack direction="block" gap="base">
          {landingPages.map((page) => (
            <s-box key={page._id} padding="base" borderWidth="base" borderRadius="base" background="subdued">
              <s-stack direction="block" gap="small-100">
                <s-stack direction="inline" justifyContent="space-between" alignItems="center" gap="small-100">
                  <s-text fontWeight="semibold">{page.title}</s-text>
                  <s-badge tone={page.isActive ? "success" : "neutral"}>
                    {page.isActive ? "Active" : "Draft"}
                  </s-badge>
                </s-stack>

                <s-stack direction="inline" justifyContent="space-between" alignItems="center" gap="small-100">
                  <s-badge tone="info">
                    {SOURCE_LABELS[page.campaignSource] || page.campaignSource}
                  </s-badge>
                  <s-text tone="subdued" title="Unique Views (legacy views) • Quiz completions • Orders • Revenue • Conversion rate">
                    {page.uniqueViews || 0} views{page.views ? ` (${page.views} total)` : ""} • {page.quizCompletions || 0} done • {page.orders || 0} orders • {formatMoney(page.revenue || 0, page.currency)} • {page.conversionRate || 0}% CVR
                  </s-text>
                </s-stack>

                <s-text tone="subdued">Quiz: {page.quizId?.title || "—"}</s-text>

                <s-divider />

                <s-stack direction="inline" gap="small-100">
                  <s-button variant="secondary" onClick={() => handleCopy(page)}>
                    {copiedId === page._id ? "Copied!" : "Copy Ad URL"}
                  </s-button>
                  <s-button
                    variant="secondary"
                    href={getCampaignUrl(page, false)}
                    target="_blank"
                  >
                    Preview
                  </s-button>
                  <s-button variant="secondary" onClick={() => onEdit(page)}>
                    Edit
                  </s-button>
                  <s-button tone="critical" onClick={() => onDelete(page)}>
                    Delete
                  </s-button>
                </s-stack>
              </s-stack>
            </s-box>
          ))}
        </s-stack>
      ) : (
        <s-table>
          <s-table-header-row>
            <s-table-header listSlot="primary">Page Title</s-table-header>
            <s-table-header>Source</s-table-header>
            <s-table-header>Linked Quiz</s-table-header>
            <s-table-header>Views</s-table-header>
            <s-table-header>Done</s-table-header>
            <s-table-header>Orders</s-table-header>
            <s-table-header>Revenue</s-table-header>
            <s-table-header>CVR</s-table-header>
            <s-table-header>Status</s-table-header>
            <s-table-header>Actions</s-table-header>
          </s-table-header-row>
          <s-table-body>
            {landingPages.map((page) => (
              <s-table-row key={page._id}>
                <s-table-cell>
                  <s-text fontWeight="semibold">{page.title}</s-text>
                </s-table-cell>
                <s-table-cell>
                  <s-badge tone="info">
                    {SOURCE_LABELS[page.campaignSource] || page.campaignSource}
                  </s-badge>
                </s-table-cell>
                <s-table-cell>{page.quizId?.title || "—"}</s-table-cell>
                <s-table-cell>
                  <span title={page.views ? `Legacy total: ${page.views}` : "Unique views"}>
                    {page.uniqueViews || 0}
                  </span>
                </s-table-cell>
                <s-table-cell>{page.quizCompletions || 0}</s-table-cell>
                <s-table-cell>{page.orders || 0}</s-table-cell>
                <s-table-cell>{formatMoney(page.revenue || 0, page.currency)}</s-table-cell>
                <s-table-cell>{page.conversionRate || 0}%</s-table-cell>
                <s-table-cell>
                  <s-badge tone={page.isActive ? "success" : "neutral"}>
                    {page.isActive ? "Active" : "Draft"}
                  </s-badge>
                </s-table-cell>
                <s-table-cell>
                  <s-stack direction="inline" gap="small-100" alignItems="center">
                    <s-button
                      variant="secondary"
                      href={getCampaignUrl(page, false)}
                      target="_blank"
                    >
                      Preview
                    </s-button>
                    <s-button variant="secondary" onClick={() => handleCopy(page)}>
                      {copiedId === page._id ? "Copied!" : "Copy Ad URL"}
                    </s-button>
                    <s-button variant="secondary" onClick={() => onEdit(page)}>
                      Edit
                    </s-button>
                    <s-button variant="secondary" tone="critical" onClick={() => onDelete(page)}>
                      Delete
                    </s-button>
                  </s-stack>
                </s-table-cell>
              </s-table-row>
            ))}
          </s-table-body>
        </s-table>
      )}
    </s-section>
  );
}
