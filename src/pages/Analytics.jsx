import { useCallback, useEffect, useState } from "react";
import StatusBanner from "../components/Common/StatusBanner";
import PageActionButtons from "../components/Common/PageActionButtons";
import { useIsMobile } from "../hooks/useIsMobile";

export default function Analytics({ api, onNavigate }) {
  const isMobile = useIsMobile();
  const [days, setDays] = useState("30");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.getAnalyticsSummary(days);
      setData(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [api, days]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const kpis = data?.kpis || {
    quizStarts: 0,
    quizCompletions: 0,
    completionRate: 0,
    addToCarts: 0,
    attributedOrders: 0,
    attributedRevenue: 0,
    conversionRate: 0,
  };
  const funnel = data?.funnel || {
    started: 0,
    q1: 0,
    q2: 0,
    completed: 0,
    addToCart: 0,
    purchased: 0,
  };
  const topProducts = data?.topProducts || [];
  const topPreferences = data?.topPreferences || [];
  const campaignPerformance = data?.campaignPerformance || [];
  const funnelMax = Math.max(1, funnel.started || 1);

  return (
    <s-page heading="Conversion Intelligence & Analytics">
      <s-button
        slot="primary-action"
        variant="primary"
        href={`/app/api/analytics/export?days=${encodeURIComponent(days)}`}
        target="_blank"
      >
        Export CSV
      </s-button>
      <PageActionButtons onNavigate={onNavigate} onRefresh={loadAnalytics} refreshing={loading} />
      <StatusBanner tone="critical" message={error} onDismiss={() => setError("")} />

      {onNavigate ? (
        <s-box>
          <s-button icon="arrow-left" onClick={() => onNavigate("/app")}>
            Back to Dashboard
          </s-button>
        </s-box>
      ) : null}

      <s-section heading="Date Range">
        <s-select
          label="Reporting Window"
          value={days}
          onChange={(e) => setDays(e.currentTarget.value)}
        >
          <s-option value="7">Last 7 days</s-option>
          <s-option value="30">Last 30 days</s-option>
          <s-option value="all">All time</s-option>
        </s-select>
      </s-section>

      {loading && !data ? (
        <s-section heading="Loading Analytics">
          <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
            <s-text tone="subdued">Calculating conversion metrics...</s-text>
          </s-box>
        </s-section>
      ) : (
        <>
          <s-section heading="Key Performance Indicators">
            <s-grid gridTemplateColumns={isMobile ? "1fr" : "repeat(4, 1fr)"} gap="base">
              <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
                <s-stack direction="block" gap="small-100">
                  <s-text fontWeight="semibold" tone="subdued">Quiz Completions</s-text>
                  <s-heading fontSize="large">{kpis.quizCompletions}</s-heading>
                  <s-text tone="subdued">{kpis.completionRate}% completion rate</s-text>
                </s-stack>
              </s-box>

              <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
                <s-stack direction="block" gap="small-100">
                  <s-text fontWeight="semibold" tone="subdued">Add to Carts</s-text>
                  <s-heading fontSize="large">{kpis.addToCarts}</s-heading>
                  <s-text tone="subdued">Products &amp; bundles added</s-text>
                </s-stack>
              </s-box>

              <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
                <s-stack direction="block" gap="small-100">
                  <s-text fontWeight="semibold" tone="subdued">Conversion Rate</s-text>
                  <s-heading fontSize="large">{kpis.conversionRate}%</s-heading>
                  <s-text tone="subdued">{kpis.attributedOrders} attributed orders</s-text>
                </s-stack>
              </s-box>

              <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
                <s-stack direction="block" gap="small-100">
                  <s-text fontWeight="semibold" tone="subdued">Attributed Revenue</s-text>
                  <s-heading fontSize="large">${Number(kpis.attributedRevenue || 0).toFixed(2)}</s-heading>
                  <s-text tone="subdued">Verified paid orders</s-text>
                </s-stack>
              </s-box>
            </s-grid>
          </s-section>

          <s-section heading="Conversion Funnel">
            <s-stack direction="block" gap="base">
              {[
                { label: "1. Started Quiz", val: funnel.started },
                { label: "2. Answered Q1", val: funnel.q1 },
                { label: "3. Answered Q2+", val: funnel.q2 },
                { label: "4. Completed Quiz", val: funnel.completed },
                { label: "5. Added to Cart", val: funnel.addToCart },
                { label: "6. Purchased (Attributed)", val: funnel.purchased },
              ].map((step) => (
                <s-stack key={step.label} direction="block" gap="small-100">
                  <s-stack direction="inline" justifyContent="space-between">
                    <s-text>{step.label}</s-text>
                    <s-text fontWeight="semibold">{step.val}</s-text>
                  </s-stack>
                  <s-progress
                    accessibilityLabel={step.label}
                    value={step.val}
                    max={funnelMax}
                    tone="neutral"
                  />
                </s-stack>
              ))}
            </s-stack>
          </s-section>

          <s-section heading="Top Recommended Products">
            {!topProducts.length ? (
              <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
                <s-text tone="subdued">No product recommendations recorded yet in this period.</s-text>
              </s-box>
            ) : (
              <s-table>
                <s-table-header-row>
                  <s-table-header listSlot="primary">Product</s-table-header>
                  <s-table-header>Price</s-table-header>
                  <s-table-header>Recommendations</s-table-header>
                </s-table-header-row>
                <s-table-body>
                  {topProducts.map((item) => (
                    <s-table-row key={item.productId}>
                      <s-table-cell><s-text fontWeight="semibold">{item.title}</s-text></s-table-cell>
                      <s-table-cell>{item.currency} {Number(item.price || 0).toFixed(2)}</s-table-cell>
                      <s-table-cell>{item.recommendations}</s-table-cell>
                    </s-table-row>
                  ))}
                </s-table-body>
              </s-table>
            )}
          </s-section>

          <s-section heading="Top Customer Preferences">
            {!topPreferences.length ? (
              <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
                <s-text tone="subdued">No preference trends recorded yet in this period.</s-text>
              </s-box>
            ) : (
              <s-table>
                <s-table-header-row>
                  <s-table-header>Type</s-table-header>
                  <s-table-header listSlot="primary">Preference</s-table-header>
                  <s-table-header>Selections</s-table-header>
                </s-table-header-row>
                <s-table-body>
                  {topPreferences.map((pref) => (
                    <s-table-row key={`${pref.category}-${pref.value}`}>
                      <s-table-cell><s-badge tone="info">{pref.category}</s-badge></s-table-cell>
                      <s-table-cell><s-text fontWeight="semibold">{pref.value}</s-text></s-table-cell>
                      <s-table-cell>{pref.count}</s-table-cell>
                    </s-table-row>
                  ))}
                </s-table-body>
              </s-table>
            )}
          </s-section>

          <s-section heading="Campaign Landing Page Performance">
            {!campaignPerformance.length ? (
              <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
                <s-text tone="subdued">No campaign landing pages created yet.</s-text>
              </s-box>
            ) : (
              <s-table>
                <s-table-header-row>
                  <s-table-header listSlot="primary">Campaign</s-table-header>
                  <s-table-header>Views</s-table-header>
                  <s-table-header>Completions</s-table-header>
                  <s-table-header>Orders</s-table-header>
                  <s-table-header>Revenue</s-table-header>
                  <s-table-header>Conv. Rate</s-table-header>
                </s-table-header-row>
                <s-table-body>
                  {campaignPerformance.map((lp) => (
                    <s-table-row key={lp._id}>
                      <s-table-cell><s-text fontWeight="semibold">{lp.title}</s-text></s-table-cell>
                      <s-table-cell>{lp.views}</s-table-cell>
                      <s-table-cell>{lp.completions}</s-table-cell>
                      <s-table-cell>{lp.orders}</s-table-cell>
                      <s-table-cell>${Number(lp.revenue || 0).toFixed(2)}</s-table-cell>
                      <s-table-cell>{lp.conversionRate}%</s-table-cell>
                    </s-table-row>
                  ))}
                </s-table-body>
              </s-table>
            )}
          </s-section>
        </>
      )}
    </s-page>
  );
}
