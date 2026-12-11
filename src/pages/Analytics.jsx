import { useCallback, useEffect, useState } from "react";
import StatusBanner from "../components/Common/StatusBanner";
import PageActionButtons from "../components/Common/PageActionButtons";
import { useIsMobile } from "../hooks/useIsMobile";

export default function Analytics({ api, onNavigate }) {
  const isMobile = useIsMobile();
  const [days, setDays] = useState("30");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [revTab, setRevTab] = useState("campaign");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.getAnalyticsSummary(days, startDate, endDate);
      setData(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [api, days, startDate, endDate]);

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
        href={`/app/api/analytics/export?days=${encodeURIComponent(days)}${days === "custom" && startDate ? `&startDate=${encodeURIComponent(startDate)}` : ""}${days === "custom" && endDate ? `&endDate=${encodeURIComponent(endDate)}` : ""}`}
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
        <s-stack direction="inline" justifyContent="space-between" alignItems="end" gap="base">
          <s-select
            label="Reporting Window"
            value={days}
            onChange={(e) => setDays(e.currentTarget.value)}
          >
            <s-option value="today">Today</s-option>
            <s-option value="7">Last 7 days</s-option>
            <s-option value="30">Last 30 days</s-option>
            <s-option value="custom">Custom</s-option>
            <s-option value="all">All time</s-option>
          </s-select>
          {days === "custom" ? (
            <s-stack direction="inline" gap="small-100" alignItems="end">
              <label style={{ fontSize: "12px", display: "flex", flexDirection: "column", gap: "4px" }}>
                From
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  style={{ padding: "6px 8px", borderRadius: "6px", border: "1px solid #cbd5e1" }}
                />
              </label>
              <label style={{ fontSize: "12px", display: "flex", flexDirection: "column", gap: "4px" }}>
                To
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  style={{ padding: "6px 8px", borderRadius: "6px", border: "1px solid #cbd5e1" }}
                />
              </label>
            </s-stack>
          ) : null}
          <s-stack direction="inline" gap="small-100">
            <s-button
              variant="secondary"
              disabled={loading}
              onClick={async () => {
                await api.seedDemoAnalytics();
                await loadAnalytics();
              }}
            >
              Seed demo events (Dev)
            </s-button>
            <s-button
              variant="secondary"
              disabled={loading}
              onClick={async () => {
                await api.clearDemoAnalytics();
                await loadAnalytics();
              }}
            >
              Clear demo events (Dev)
            </s-button>
          </s-stack>
        </s-stack>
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

          <s-section heading="Quiz Question Drop-Off">
            {!(data?.questionDropOff || []).length ? (
              <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
                <s-text tone="subdued">No question-level drop-off data recorded yet.</s-text>
              </s-box>
            ) : (
              <s-table>
                <s-table-header-row>
                  <s-table-header listSlot="primary">Question</s-table-header>
                  <s-table-header>Sessions Reached</s-table-header>
                  <s-table-header>Drop-Off</s-table-header>
                </s-table-header-row>
                <s-table-body>
                  {(data?.questionDropOff || []).map((q) => (
                    <s-table-row key={q.questionId}>
                      <s-table-cell><s-text fontWeight="semibold">{q.questionId}</s-text></s-table-cell>
                      <s-table-cell>{q.reached || 0}</s-table-cell>
                      <s-table-cell>{q.dropOffRate || 0}%</s-table-cell>
                    </s-table-row>
                  ))}
                </s-table-body>
              </s-table>
            )}
          </s-section>

          <s-section heading="Revenue Attribution">
            <s-stack direction="block" gap="base">
              <s-stack direction="inline" gap="small-100">
                <s-button variant={revTab === "campaign" ? "primary" : "secondary"} onClick={() => setRevTab("campaign")}>
                  By Campaign
                </s-button>
                <s-button variant={revTab === "quiz" ? "primary" : "secondary"} onClick={() => setRevTab("quiz")}>
                  By Quiz
                </s-button>
                <s-button variant={revTab === "product" ? "primary" : "secondary"} onClick={() => setRevTab("product")}>
                  By Product
                </s-button>
              </s-stack>

              {revTab === "campaign" ? (
                !campaignPerformance.length ? (
                  <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
                    <s-text tone="subdued">No campaign revenue attributed yet.</s-text>
                  </s-box>
                ) : (
                  <s-table>
                    <s-table-header-row>
                      <s-table-header listSlot="primary">Campaign</s-table-header>
                      <s-table-header>Orders</s-table-header>
                      <s-table-header>Revenue (₹)</s-table-header>
                    </s-table-header-row>
                    <s-table-body>
                      {campaignPerformance.map((c) => (
                        <s-table-row key={c._id}>
                          <s-table-cell>{c.title}</s-table-cell>
                          <s-table-cell>{c.orders || 0}</s-table-cell>
                          <s-table-cell>₹{Number(c.revenue || 0).toLocaleString("en-IN")}</s-table-cell>
                        </s-table-row>
                      ))}
                    </s-table-body>
                  </s-table>
                )
              ) : revTab === "quiz" ? (
                !(data?.revenueByQuiz || []).length ? (
                  <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
                    <s-text tone="subdued">No quiz revenue attributed yet.</s-text>
                  </s-box>
                ) : (
                  <s-table>
                    <s-table-header-row>
                      <s-table-header listSlot="primary">Quiz</s-table-header>
                      <s-table-header>Orders</s-table-header>
                      <s-table-header>Revenue (₹)</s-table-header>
                    </s-table-header-row>
                    <s-table-body>
                      {(data?.revenueByQuiz || []).map((q) => (
                        <s-table-row key={q._id}>
                          <s-table-cell>{q.title || q._id}</s-table-cell>
                          <s-table-cell>{q.orders || 0}</s-table-cell>
                          <s-table-cell>₹{Number(q.revenue || 0).toLocaleString("en-IN")}</s-table-cell>
                        </s-table-row>
                      ))}
                    </s-table-body>
                  </s-table>
                )
              ) : !topProducts.length ? (
                <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
                  <s-text tone="subdued">No product revenue attributed yet.</s-text>
                </s-box>
              ) : (
                <s-table>
                  <s-table-header-row>
                    <s-table-header listSlot="primary">Product</s-table-header>
                    <s-table-header>Clicked</s-table-header>
                    <s-table-header>Add to Cart</s-table-header>
                  </s-table-header-row>
                  <s-table-body>
                    {topProducts.map((p) => (
                      <s-table-row key={p.productId}>
                        <s-table-cell>{p.title || p.productId}</s-table-cell>
                        <s-table-cell>{p.clicks || 0}</s-table-cell>
                        <s-table-cell>{p.addToCarts || 0}</s-table-cell>
                      </s-table-row>
                    ))}
                  </s-table-body>
                </s-table>
              )}
            </s-stack>
          </s-section>
        </>
      )}
    </s-page>
  );
}
