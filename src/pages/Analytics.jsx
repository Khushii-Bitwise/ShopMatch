import { useCallback, useEffect, useState } from "react";
import { BarChart, DonutChart, LineChart } from "@shopify/polaris-viz";
import StatusBanner from "../components/Common/StatusBanner";
import PageActionButtons from "../components/Common/PageActionButtons";
import { useIsMobile } from "../hooks/useIsMobile";
import { formatMoney } from "../utils/helpers";

export default function Analytics({ api, onNavigate }) {
  const isMobile = useIsMobile();
  const [days, setDays] = useState("30");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [revTab, setRevTab] = useState("campaign");
  const [selectedDropOffQuiz, setSelectedDropOffQuiz] = useState("all");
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
  const questionDropOff = data?.questionDropOff || [];
  const currency = data?.currency || "USD";

  const exportHref = `/app/api/analytics/export?days=${encodeURIComponent(days)}${
    days === "custom" && startDate ? `&startDate=${encodeURIComponent(startDate)}` : ""
  }${days === "custom" && endDate ? `&endDate=${encodeURIComponent(endDate)}` : ""}`;

  const firstStepVal = Math.max(1, Number(funnel.started || 0));
  const funnelSteps = [
    { stepNum: 1, label: "Started Quiz", val: Number(funnel.started || 0) },
    { stepNum: 2, label: "Answered Q1", val: Number(funnel.q1 || 0) },
    { stepNum: 3, label: "Answered Q2+", val: Number(funnel.q2 || 0) },
    { stepNum: 4, label: "Completed Quiz", val: Number(funnel.completed || 0) },
    { stepNum: 5, label: "Added to Cart", val: Number(funnel.addToCart || 0) },
    { stepNum: 6, label: "Purchased", val: Number(funnel.purchased || 0) },
  ].map((step, idx, arr) => {
    const prev = idx > 0 ? arr[idx - 1].val : 0;
    const dropOff = idx > 0 && prev > 0 ? Math.max(0, Math.round(((prev - step.val) / prev) * 100)) : 0;
    const pctOfStart = Math.round((step.val / firstStepVal) * 100);
    const badgeTone = idx === 0 ? "info" : dropOff >= 30 ? "critical" : dropOff >= 10 ? "warning" : "success";
    return {
      ...step,
      dropOff,
      pctOfStart,
      badgeTone,
      badgeLabel: idx === 0 ? "Start" : `-${dropOff}% drop-off`,
    };
  });

  const preferenceDonutData = topPreferences.slice(0, 6).map((pref) => ({
    name: `${pref.value} (${pref.category})`,
    data: [{ key: pref.value, value: Number(pref.count || 0) }],
  }));

  const campaignDonutData = campaignPerformance.map((lp) => ({
    name: lp.title || "Untitled",
    data: [{ key: lp.title || "Untitled", value: Number(lp.revenue || 0) }],
  }));

  const revenueByCampaign = data?.revenueByCampaign || campaignPerformance;
  const revenueByQuiz = data?.revenueByQuiz || [];

  const revChartData =
    revTab === "campaign"
      ? [
          {
            name: `Revenue (${currency})`,
            data: revenueByCampaign.map((c) => ({
              key: c.title || "Untitled",
              value: Number(c.revenue || 0),
            })),
          },
        ]
      : revTab === "quiz"
        ? [
            {
              name: `Revenue (${currency})`,
              data: revenueByQuiz.map((q) => ({
                key: q.title || q._id || "Quiz",
                value: Number(q.revenue || 0),
              })),
            },
          ]
        : [
            {
              name: "Add to Carts",
              data: topProducts.map((p) => ({
                key: p.title || p.productId || "Product",
                value: Number(p.addToCarts || 0),
              })),
            },
          ];

  const TYPE_LABELS = {
    product_finder: "Product Finder",
    gift_finder: "Smart Gift Finder",
    compatibility: "Compatibility Checker",
  };
  const formatTypeLabel = (val) => TYPE_LABELS[val] || val;

  const groupedQuestions = Object.entries(
    questionDropOff.reduce((acc, q) => {
      const group = q.quizTitle || "Quiz";
      if (!acc[group]) acc[group] = [];
      acc[group].push(q);
      return acc;
    }, {})
  ).filter(([, rows]) => rows.length > 0);

  const biggestDropStep = funnelSteps
    .slice(1)
    .reduce((max, s) => (s.dropOff > (max?.dropOff ?? -1) ? s : max), null);
  const funnelTakeaway = biggestDropStep && biggestDropStep.dropOff > 0
    ? `Biggest drop-off is at ${biggestDropStep.label} (${biggestDropStep.dropOff}% left).`
    : "Visitors are progressing steadily through the funnel.";

  const topPref = topPreferences[0];
  const prefTakeaway = topPref
    ? `Most shoppers selected "${topPref.value}" (${topPref.count} selections).`
    : "No preference selections recorded yet.";

  const topCampaign = campaignPerformance.reduce(
    (best, c) => (Number(c.revenue || 0) > Number(best?.revenue || 0) ? c : best),
    campaignPerformance[0]
  );
  const campaignTakeaway = topCampaign
    ? `"${topCampaign.title}" leads with ${formatMoney(topCampaign.revenue || 0, currency)} in revenue.`
    : "No campaign revenue recorded yet.";

  const funnelChartData = [
    {
      name: "Visitors",
      data: funnelSteps.map((s) => ({ key: `${s.stepNum}. ${s.label}`, value: s.val })),
    },
  ];

  const totalPrefSelections = Math.max(
    1,
    topPreferences.reduce((sum, p) => sum + Number(p.count || 0), 0)
  );

  return (
    <s-page heading="Analytics" subtitle="Track quiz engagement, customer preferences, and attributed sales.">
      <s-box paddingBlockEnd="base">
        <s-stack direction="inline" justifyContent="space-between" alignItems="center" gap="base">
          <s-stack direction="inline" alignItems="center" gap="small">
            <s-button
              variant="tertiary"
              icon="arrow-left"
              accessibilityLabel="Back to Dashboard"
              onClick={() => onNavigate?.("/app")}
            />
            <s-stack direction="block" gap="small-100">
              <s-heading>Analytics</s-heading>
              <s-text tone="subdued">Track quiz engagement, customer preferences, and attributed sales.</s-text>
            </s-stack>
          </s-stack>
          <s-stack direction="inline" gap="small">
            <s-button variant="secondary" href={exportHref} target="_blank">
              Export CSV
            </s-button>
            <s-button variant="primary" icon="refresh" loading={loading} onClick={loadAnalytics}>
              Refresh
            </s-button>
          </s-stack>
        </s-stack>
      </s-box>
      <StatusBanner tone="critical" message={error} onDismiss={() => setError("")} />

      <s-stack direction="block" gap="large">

        <s-stack direction="inline" justifyContent="end" alignItems="end" gap="base">
          {days === "custom" ? (
            <s-stack direction="inline" gap="small-100" alignItems="end">
              <s-text-field
                type="date"
                label="From"
                value={startDate}
                onChange={(e) => setStartDate(e.currentTarget.value)}
              />
              <s-text-field
                type="date"
                label="To"
                value={endDate}
                onChange={(e) => setEndDate(e.currentTarget.value)}
              />
            </s-stack>
          ) : null}
          <s-select
            label="Date range"
            value={days}
            onChange={(e) => setDays(e.currentTarget.value)}
          >
            <s-option value="today">Today</s-option>
            <s-option value="7">Last 7 days</s-option>
            <s-option value="30">Last 30 days</s-option>
            <s-option value="custom">Custom</s-option>
            <s-option value="all">All time</s-option>
          </s-select>
        </s-stack>

        {loading && !data ? (
          <s-section heading="Loading Analytics">
            <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
              <s-text tone="subdued">Calculating conversion metrics...</s-text>
            </s-box>
          </s-section>
        ) : (
          <>
            <s-section heading="Key Metrics">
              <s-stack direction="block" gap="small-100">
                <s-text tone="subdued">Overview of quiz traffic, completions, and attributed orders.</s-text>
                <s-grid gridTemplateColumns={isMobile ? "1fr" : "repeat(3, 1fr)"} gap="base">
                  <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
                    <s-stack direction="block" gap="small-100">
                      <s-stack direction="inline" justifyContent="space-between" alignItems="center">
                        <s-text fontWeight="semibold" tone="subdued">Quiz Starts</s-text>
                        <s-icon type="play" tone="subdued" />
                      </s-stack>
                      <s-heading fontSize="large">{kpis.quizStarts || 0}</s-heading>
                      <s-text tone="subdued">Visitors who started a quiz</s-text>
                    </s-stack>
                  </s-box>

                  <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
                    <s-stack direction="block" gap="small-100">
                      <s-stack direction="inline" justifyContent="space-between" alignItems="center">
                        <s-text fontWeight="semibold" tone="subdued">Completion Rate</s-text>
                        <s-icon type="check-circle" tone="subdued" />
                      </s-stack>
                      <s-heading fontSize="large">{kpis.completionRate || 0}%</s-heading>
                      <s-text tone="subdued">Visitors who finished the quiz ({kpis.quizCompletions || 0})</s-text>
                    </s-stack>
                  </s-box>

                  <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
                    <s-stack direction="block" gap="small-100">
                      <s-stack direction="inline" justifyContent="space-between" alignItems="center">
                        <s-text fontWeight="semibold" tone="subdued">Add to Carts</s-text>
                        <s-icon type="cart" tone="subdued" />
                      </s-stack>
                      <s-heading fontSize="large">{kpis.addToCarts || 0}</s-heading>
                      <s-text tone="subdued">Recommended items added to cart</s-text>
                    </s-stack>
                  </s-box>

                  <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
                    <s-stack direction="block" gap="small-100">
                      <s-stack direction="inline" justifyContent="space-between" alignItems="center">
                        <s-text fontWeight="semibold" tone="subdued">Orders</s-text>
                        <s-icon type="order" tone="subdued" />
                      </s-stack>
                      <s-heading fontSize="large">{kpis.attributedOrders || 0}</s-heading>
                      <s-text tone="subdued">Paid orders from quiz sessions</s-text>
                    </s-stack>
                  </s-box>

                  <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
                    <s-stack direction="block" gap="small-100">
                      <s-stack direction="inline" justifyContent="space-between" alignItems="center">
                        <s-text fontWeight="semibold" tone="subdued">Revenue</s-text>
                        <s-icon type="cash-dollar" tone="subdued" />
                      </s-stack>
                      <s-heading fontSize="large">{formatMoney(kpis.attributedRevenue || 0, currency)}</s-heading>
                      <s-text tone="subdued">Verified sales from quiz traffic</s-text>
                    </s-stack>
                  </s-box>

                  <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
                    <s-stack direction="block" gap="small-100">
                      <s-stack direction="inline" justifyContent="space-between" alignItems="center">
                        <s-text fontWeight="semibold" tone="subdued">Conversion Rate</s-text>
                        <s-icon type="chart-vertical-filled" tone="subdued" />
                      </s-stack>
                      <s-heading fontSize="large">{kpis.conversionRate || 0}%</s-heading>
                      <s-text tone="subdued">Share of quiz starts that bought</s-text>
                    </s-stack>
                  </s-box>
                </s-grid>
              </s-stack>
            </s-section>

            <s-section heading="Conversion Funnel">
              <s-stack direction="block" gap="base">
                <s-banner tone="info">{funnelTakeaway}</s-banner>
                <s-stack direction="block" gap="base">
                  {funnelSteps.map((step, idx) => {
                    const progressTone =
                      idx === 0 ? "info" : step.dropOff >= 30 ? "critical" : step.dropOff >= 10 ? "warning" : "success";
                    return (
                      <s-stack key={step.stepNum} direction="block" gap="small-100">
                        <s-stack direction="inline" justifyContent="space-between" alignItems="center">
                          <s-text fontWeight="semibold">{step.stepNum}. {step.label}</s-text>
                          <s-stack direction="inline" gap="small-100" alignItems="center">
                            <s-text fontWeight="semibold">{step.val}</s-text>
                            <s-badge tone={step.badgeTone}>{step.pctOfStart}%</s-badge>
                          </s-stack>
                        </s-stack>
                        <s-progress
                          accessibilityLabel={step.label}
                          value={step.pctOfStart}
                          max={100}
                          tone={progressTone}
                        />
                      </s-stack>
                    );
                  })}
                </s-stack>
              </s-stack>
            </s-section>

            <s-section heading="Customer Preferences">
              <s-stack direction="block" gap="base">
                <s-text tone="subdued">Most selected budgets, occasions, and style preferences.</s-text>
                {!topPreferences.length ? (
                  <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
                    <s-text tone="subdued">No preference trends recorded yet in this period.</s-text>
                  </s-box>
                ) : (
                  <>
                    <s-grid gridTemplateColumns={isMobile ? "1fr" : "1fr 1fr"} gap="base" alignItems="center">
                      <s-box blockSize="260px">
                        <DonutChart data={preferenceDonutData} legendPosition="bottom" isAnimated />
                      </s-box>
                      <s-stack direction="block" gap="small-100">
                        {topPreferences.map((pref) => {
                          const share = Math.round((Number(pref.count || 0) / totalPrefSelections) * 100);
                          return (
                            <s-box key={`${pref.category}-${pref.value}`} padding="small-100" borderWidth="base" borderRadius="base">
                              <s-stack direction="inline" justifyContent="space-between" alignItems="center">
                                <s-stack direction="inline" gap="small-100" alignItems="center">
                                  <s-text fontWeight="semibold">{pref.value}</s-text>
                                  <s-badge tone="info">{formatTypeLabel(pref.category)}</s-badge>
                                </s-stack>
                                <s-stack direction="inline" gap="small-100" alignItems="center">
                                  <s-text tone="subdued">{pref.count} selections</s-text>
                                  <s-badge tone="success">{share}%</s-badge>
                                </s-stack>
                              </s-stack>
                            </s-box>
                          );
                        })}
                      </s-stack>
                    </s-grid>
                    <s-text tone="subdued">{prefTakeaway}</s-text>
                  </>
                )}
              </s-stack>
            </s-section>

            <s-section heading="Campaign Performance">
              <s-stack direction="block" gap="base">
                <s-text tone="subdued">How each ad landing page converts visitors into orders.</s-text>
                {!campaignPerformance.length ? (
                  <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
                    <s-text tone="subdued">No campaign landing pages created yet.</s-text>
                  </s-box>
                ) : (
                  <>
                    <s-text tone="subdued">{campaignTakeaway}</s-text>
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
                            <s-table-cell>{lp.uniqueViews ?? lp.views ?? 0}</s-table-cell>
                            <s-table-cell>{lp.completions}</s-table-cell>
                            <s-table-cell>{lp.orders}</s-table-cell>
                            <s-table-cell>{formatMoney(lp.revenue || 0, currency)}</s-table-cell>
                            <s-table-cell>
                              <s-badge tone={Number(lp.conversionRate || 0) > 0 ? "success" : "info"}>
                                {lp.conversionRate || 0}%
                              </s-badge>
                            </s-table-cell>
                          </s-table-row>
                        ))}
                      </s-table-body>
                    </s-table>
                  </>
                )}
              </s-stack>
            </s-section>

            <s-section heading="Top Recommended Products">
              <s-stack direction="block" gap="base">
                <s-text tone="subdued">Products most frequently matched, clicked, and added to cart.</s-text>
                {!topProducts.length ? (
                  <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
                    <s-text tone="subdued">No product recommendations recorded yet in this period.</s-text>
                  </s-box>
                ) : (
                  <s-table>
                    <s-table-header-row>
                      <s-table-header listSlot="primary">Product</s-table-header>
                      <s-table-header>Price</s-table-header>
                      <s-table-header>Recommended</s-table-header>
                      <s-table-header>Clicked</s-table-header>
                      <s-table-header>Bought / ATC</s-table-header>
                    </s-table-header-row>
                    <s-table-body>
                      {topProducts.map((item) => (
                        <s-table-row key={item.productId}>
                          <s-table-cell><s-text fontWeight="semibold">{item.title}</s-text></s-table-cell>
                          <s-table-cell>{formatMoney(item.price || 0, item.currency || currency)}</s-table-cell>
                          <s-table-cell>{item.recommendations || 0}</s-table-cell>
                          <s-table-cell>{item.clicks || 0}</s-table-cell>
                          <s-table-cell>{item.orders ?? item.addToCarts ?? 0}</s-table-cell>
                        </s-table-row>
                      ))}
                    </s-table-body>
                  </s-table>
                )}
              </s-stack>
            </s-section>

            <s-section heading="Quiz Question Drop-Off">
              <s-stack direction="block" gap="base">
                <s-stack direction="inline" justifyContent="space-between" alignItems="center" gap="base">
                  <s-text tone="subdued">Questions where visitors most often leave before finishing.</s-text>
                  {groupedQuestions.length > 1 ? (
                    <s-select
                      label="Filter by quiz"
                      value={selectedDropOffQuiz}
                      onChange={(e) => setSelectedDropOffQuiz(e.currentTarget.value)}
                    >
                      <s-option value="all">All quizzes</s-option>
                      {groupedQuestions.map(([quizTitle]) => (
                        <s-option key={quizTitle} value={quizTitle}>{quizTitle}</s-option>
                      ))}
                    </s-select>
                  ) : null}
                </s-stack>
                {!groupedQuestions.length ? (
                  <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
                    <s-text tone="subdued">No question-level drop-off data recorded yet.</s-text>
                  </s-box>
                ) : (
                  <s-table>
                    <s-table-header-row>
                      <s-table-header listSlot="primary">Question</s-table-header>
                      <s-table-header>Quiz</s-table-header>
                      <s-table-header>Reached</s-table-header>
                      <s-table-header>Drop-Off</s-table-header>
                    </s-table-header-row>
                    <s-table-body>
                      {groupedQuestions
                        .filter(([quizTitle]) => selectedDropOffQuiz === "all" || quizTitle === selectedDropOffQuiz)
                        .flatMap(([quizTitle, questions]) =>
                          questions.map((q) => (
                            <s-table-row key={`${q.quizId}_${q.questionId}`}>
                              <s-table-cell>
                                <s-text fontWeight="semibold">{q.questionText || q.questionId}</s-text>
                              </s-table-cell>
                              <s-table-cell><s-badge tone="info">{quizTitle}</s-badge></s-table-cell>
                              <s-table-cell>{q.reached || 0}</s-table-cell>
                              <s-table-cell>
                                <s-badge tone={Number(q.dropOffRate || 0) >= 30 ? "critical" : Number(q.dropOffRate || 0) >= 10 ? "warning" : "success"}>
                                  {q.dropOffRate || 0}%
                                </s-badge>
                              </s-table-cell>
                            </s-table-row>
                          ))
                        )}
                    </s-table-body>
                  </s-table>
                )}
              </s-stack>
            </s-section>

            <s-section heading="Revenue Attribution">
              <s-stack direction="block" gap="base">
                <s-text tone="subdued">Compare sales by campaign, quiz, or product.</s-text>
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
                  !revenueByCampaign.length ? (
                    <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
                      <s-text tone="subdued">No campaign revenue attributed yet.</s-text>
                    </s-box>
                  ) : (
                    <>
                      <s-box blockSize="240px">
                        <LineChart data={revChartData} isAnimated />
                      </s-box>
                      <s-table>
                        <s-table-header-row>
                          <s-table-header listSlot="primary">Campaign</s-table-header>
                          <s-table-header>Orders</s-table-header>
                          <s-table-header>Revenue ({currency})</s-table-header>
                        </s-table-header-row>
                        <s-table-body>
                          {revenueByCampaign.map((c) => (
                            <s-table-row key={c._id}>
                              <s-table-cell>{c.title}</s-table-cell>
                              <s-table-cell>{c.orders || 0}</s-table-cell>
                              <s-table-cell>{formatMoney(c.revenue || 0, currency)}</s-table-cell>
                            </s-table-row>
                          ))}
                        </s-table-body>
                      </s-table>
                    </>
                  )
                ) : revTab === "quiz" ? (
                  !revenueByQuiz.length ? (
                    <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
                      <s-text tone="subdued">No quiz revenue attributed yet.</s-text>
                    </s-box>
                  ) : (
                    <>
                      <s-box blockSize="240px">
                        <LineChart data={revChartData} isAnimated />
                      </s-box>
                      <s-table>
                        <s-table-header-row>
                          <s-table-header listSlot="primary">Quiz</s-table-header>
                          <s-table-header>Orders</s-table-header>
                          <s-table-header>Revenue ({currency})</s-table-header>
                        </s-table-header-row>
                        <s-table-body>
                          {revenueByQuiz.map((q) => (
                            <s-table-row key={q._id}>
                              <s-table-cell>{q.title || q._id}</s-table-cell>
                              <s-table-cell>{q.orders || 0}</s-table-cell>
                              <s-table-cell>{formatMoney(q.revenue || 0, currency)}</s-table-cell>
                            </s-table-row>
                          ))}
                        </s-table-body>
                      </s-table>
                    </>
                  )
                ) : !topProducts.length ? (
                  <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
                    <s-text tone="subdued">No product revenue attributed yet.</s-text>
                  </s-box>
                ) : (
                  <>
                    <BarChart data={revChartData} isAnimated />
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
                  </>
                )}
              </s-stack>
            </s-section>

          </>
        )}
      </s-stack>
    </s-page>
  );
}
