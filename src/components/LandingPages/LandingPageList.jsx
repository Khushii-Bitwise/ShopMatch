import { useMemo, useState } from "react";
import { formatMoney } from "../../utils/helpers";

const SOURCE_LABELS = {
  facebook: "Facebook",
  instagram: "Instagram",
  google_ads: "Google Ads",
  tiktok: "TikTok",
  email: "Email",
  other: "Other",
};

const SOURCE_FILTERS = [
  { key: "all", label: "All" },
  { key: "facebook", label: "Facebook" },
  { key: "google_ads", label: "Google Ads" },
  { key: "instagram", label: "Instagram" },
];

export default function LandingPageList({ landingPages, shop, onEdit, onDelete, onCreateNew }) {
  const [copiedId, setCopiedId] = useState(null);
  const [sourceFilter, setSourceFilter] = useState("all");
  const [search, setSearch] = useState("");

  const stats = useMemo(() => {
    let views = 0;
    let completions = 0;
    let orders = 0;
    let revenue = 0;
    let currency = "USD";
    for (const p of landingPages) {
      views += Number(p.uniqueViews ?? p.views ?? 0);
      completions += Number(p.quizCompletions || 0);
      orders += Number(p.orders || 0);
      revenue += Number(p.revenue || 0);
      if (p.currency) currency = p.currency;
    }
    const cvr = views > 0 ? `${((orders / views) * 100).toFixed(1)}%` : "0%";
    return { views, completions, orders, revenue, currency, cvr };
  }, [landingPages]);

  const filteredPages = useMemo(() => {
    const q = search.trim().toLowerCase();
    return landingPages.filter((p) => {
      if (sourceFilter !== "all" && p.campaignSource !== sourceFilter) return false;
      if (!q) return true;
      return (
        String(p.title || "").toLowerCase().includes(q) ||
        String(p.quizId?.title || "").toLowerCase().includes(q) ||
        String(p.slug || "").toLowerCase().includes(q)
      );
    });
  }, [landingPages, sourceFilter, search]);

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
    <s-stack direction="block" gap="base">
      <s-section>
        <s-grid gridTemplateColumns="repeat(5, 1fr)" gap="base">
          <s-stack direction="block" gap="small-100">
            <s-text tone="subdued">Views</s-text>
            <s-heading>{stats.views}</s-heading>
          </s-stack>
          <s-stack direction="block" gap="small-100">
            <s-text tone="subdued">Quiz completions</s-text>
            <s-heading>{stats.completions}</s-heading>
          </s-stack>
          <s-stack direction="block" gap="small-100">
            <s-text tone="subdued">Orders</s-text>
            <s-heading>{stats.orders}</s-heading>
          </s-stack>
          <s-stack direction="block" gap="small-100">
            <s-text tone="subdued">Revenue</s-text>
            <s-heading>{formatMoney(stats.revenue, stats.currency)}</s-heading>
          </s-stack>
          <s-stack direction="block" gap="small-100">
            <s-text tone="subdued">Conversion rate</s-text>
            <s-heading>{stats.cvr}</s-heading>
          </s-stack>
        </s-grid>
      </s-section>

      <s-section>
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
        ) : (
          <s-stack direction="block" gap="base">
            <s-stack direction="inline" gap="small" alignItems="center">
              {SOURCE_FILTERS.map((f) => (
                <s-button
                  key={f.key}
                  variant={sourceFilter === f.key ? "primary" : "secondary"}
                  onClick={() => setSourceFilter(f.key)}
                >
                  {f.label}
                </s-button>
              ))}
              <s-box flex="1">
                <s-text-field
                  placeholder="Search landing pages"
                  autocomplete="off"
                  value={search}
                  onInput={(e) => setSearch(e.currentTarget.value)}
                  onChange={(e) => setSearch(e.currentTarget.value)}
                />
              </s-box>
            </s-stack>

            <s-table>
              <s-table-header-row>
                <s-table-header listSlot="primary">Page</s-table-header>
                <s-table-header>Source</s-table-header>
                <s-table-header>Status</s-table-header>
                <s-table-header>Views</s-table-header>
                <s-table-header>Completed</s-table-header>
                <s-table-header>Orders</s-table-header>
                <s-table-header>Revenue</s-table-header>
                <s-table-header>CVR</s-table-header>
                <s-table-header>Actions</s-table-header>
              </s-table-header-row>
              <s-table-body>
                {filteredPages.map((page) => {
                  const menuId = `lp-menu-${page._id}`;
                  return (
                    <s-table-row key={page._id}>
                      <s-table-cell>
                        <s-stack direction="block" gap="small-100">
                          <s-link onClick={() => onEdit(page)}>{page.title}</s-link>
                          <s-text tone="subdued">{page.quizId?.title || "—"}</s-text>
                        </s-stack>
                      </s-table-cell>
                      <s-table-cell>
                        {SOURCE_LABELS[page.campaignSource] || page.campaignSource}
                      </s-table-cell>
                      <s-table-cell>
                        <s-badge tone={page.isActive ? "success" : "neutral"}>
                          {page.isActive ? "Active" : "Draft"}
                        </s-badge>
                      </s-table-cell>
                      <s-table-cell>{page.uniqueViews ?? page.views ?? 0}</s-table-cell>
                      <s-table-cell>{page.quizCompletions || 0}</s-table-cell>
                      <s-table-cell>{page.orders || 0}</s-table-cell>
                      <s-table-cell>{formatMoney(page.revenue || 0, page.currency)}</s-table-cell>
                      <s-table-cell>
                        {Number(page.uniqueViews ?? page.views ?? 0) > 0
                          ? `${page.conversionRate || 0}%`
                          : "—"}
                      </s-table-cell>
                      <s-table-cell>
                        <s-stack direction="inline" gap="small-100">
                          <s-button variant="secondary" onClick={() => handleCopy(page)}>
                            {copiedId === page._id ? "Copied!" : "Copy ad URL"}
                          </s-button>
                          <s-button
                            variant="secondary"
                            icon="menu-horizontal"
                            accessibilityLabel="More actions"
                            commandFor={menuId}
                          />
                          <s-menu id={menuId}>
                            <s-menu-item href={getCampaignUrl(page, false)} target="_blank">
                              Preview
                            </s-menu-item>
                            <s-menu-item onClick={() => onEdit(page)}>Edit</s-menu-item>
                            <s-menu-item tone="critical" onClick={() => onDelete(page)}>
                              Delete
                            </s-menu-item>
                          </s-menu>
                        </s-stack>
                      </s-table-cell>
                    </s-table-row>
                  );
                })}
              </s-table-body>
            </s-table>
          </s-stack>
        )}
      </s-section>

      <s-text tone="subdued" alignment="center">
        Paste a page&apos;s ad URL as the destination URL in your Facebook, Instagram or Google ad.
      </s-text>
    </s-stack>
  );
}
