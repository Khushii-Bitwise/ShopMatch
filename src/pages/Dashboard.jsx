import { useCallback, useEffect, useState } from "react";
import { DonutChart } from "@shopify/polaris-viz";
import StatusBanner from "../components/Common/StatusBanner";
import PageActionButtons from "../components/Common/PageActionButtons";
import { useIsMobile } from "../hooks/useIsMobile";

export default function Dashboard({
  api,
  onNavigate,
  themeEmbedUrl,
  themeEmbedEnabled,
  onRefreshThemeStatus,
}) {
  const isMobile = useIsMobile();
  const [stats, setStats] = useState({
    productCount: 0,
    quizCount: 0,
    activeQuizCount: 0,
    bundleCount: 0,
    activeBundleCount: 0,
  });
  const [quizzes, setQuizzes] = useState([]);
  const [bundles, setBundles] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setRefreshing(true);
    try {
      if (onRefreshThemeStatus) {
        onRefreshThemeStatus();
      }
      const [prodRes, quizRes, bundleRes] = await Promise.all([
        api.getProducts(),
        api.getQuizzes(),
        api.getBundles().catch(() => ({ bundles: [] })),
      ]);
      const quizList = quizRes.quizzes || [];
      const bundleList = bundleRes.bundles || [];
      setQuizzes(quizList);
      setBundles(bundleList);
      setStats({
        productCount: prodRes.total ?? prodRes.count ?? 0,
        quizCount: quizList.length,
        activeQuizCount: quizList.filter((q) => q.isActive).length,
        bundleCount: bundleList.length,
        activeBundleCount: bundleList.filter((b) => b.isActive).length,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setRefreshing(false);
    }
  }, [api]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const checklist = [
    {
      label: "Sync products from your store",
      done: stats.productCount > 0,
      actionLabel: "Go to Catalog",
      path: "/app/catalog",
    },
    {
      label: "Create your first product quiz",
      done: stats.quizCount > 0,
      actionLabel: "Create Quiz",
      path: "/app/quizzes",
    },
    {
      label: "Enable the storefront theme embed",
      done: Boolean(themeEmbedEnabled),
      actionLabel: "Open Theme Editor",
      href: themeEmbedUrl,
    },
    {
      label: "Publish your first landing page",
      done: false,
      actionLabel: "Landing Pages",
      path: "/app/landing-pages",
    },
  ];

  const completedSteps = checklist.filter((c) => c.done).length;

  const TYPE_LABELS = {
    product_finder: "Product Finder",
    gift_finder: "Smart Gift Finder",
    compatibility: "Compatibility Checker",
  };
  const formatTypeLabel = (val) => TYPE_LABELS[val] || val || "General";

  const quizTypeCounts = quizzes.reduce((acc, q) => {
    const key = formatTypeLabel(q.type || "general");
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  const QUIZ_COLORS = ["#008060", "#5C6AC4", "#F49342", "#47C1BF", "#DE3618"];

  const quizMixData = Object.entries(quizTypeCounts).map(([type, count], idx) => ({
    name: type,
    color: QUIZ_COLORS[idx % QUIZ_COLORS.length],
    data: [{ key: type, value: count }],
  }));

  const activeBundles = bundles.filter((b) => b.isActive);

  return (
    <s-page
      heading="ShopMatch"
      subtitle="Guide shoppers to the right products with interactive quizzes, bundles, and landing pages."
    >
      <s-button
        slot="primary-action"
        variant="primary"
        icon="plus-circle"
        onClick={() => onNavigate("/app/quizzes")}
      >
        Create Quiz
      </s-button>
      <s-button
        slot="secondary-actions"
        icon="package"
        onClick={() => onNavigate("/app/bundles")}
      >
        Bundles
      </s-button>
      <s-button
        slot="secondary-actions"
        icon="product"
        onClick={() => onNavigate("/app/catalog")}
      >
        Manage Catalog
      </s-button>
      <PageActionButtons
        showDashboard={false}
        onRefresh={loadDashboard}
        refreshing={refreshing}
      />
      <StatusBanner tone="critical" message={error} onDismiss={() => setError("")} />

      <s-stack direction="block" gap="large">
        <s-section heading="Store Overview">
          <s-stack direction="block" gap="small-100">
            <s-text tone="subdued">Live counts across your catalog, quizzes, and bundles.</s-text>
            <s-grid gridTemplateColumns={isMobile ? "1fr" : "repeat(4, 1fr)"} gap="base">
              <s-box padding="base" borderWidth="base" borderRadius="base">
                <s-stack direction="block" gap="small-100">
                  <s-stack direction="inline" gap="small-100" alignItems="center">
                    <s-icon type="product" tone="subdued" />
                    <s-text fontWeight="semibold" tone="subdued">Products Synced</s-text>
                  </s-stack>
                  <s-heading fontSize="large">{stats.productCount}</s-heading>
                  <s-stack direction="inline" gap="small-100" alignItems="center">
                    <s-badge tone="neutral">
                      {stats.productCount > 0 ? "Synced" : "Pending"}
                    </s-badge>
                    <s-text tone="subdued">ready for quizzes</s-text>
                  </s-stack>
                </s-stack>
              </s-box>

              <s-box padding="base" borderWidth="base" borderRadius="base">
                <s-stack direction="block" gap="small-100">
                  <s-stack direction="inline" gap="small-100" alignItems="center">
                    <s-icon type="question-circle" tone="subdued" />
                    <s-text fontWeight="semibold" tone="subdued">Active Quizzes</s-text>
                  </s-stack>
                  <s-heading fontSize="large">{stats.activeQuizCount}</s-heading>
                  <s-stack direction="inline" gap="small-100" alignItems="center">
                    <s-badge tone="neutral">
                      {stats.quizCount} total
                    </s-badge>
                    <s-text tone="subdued">published quizzes</s-text>
                  </s-stack>
                </s-stack>
              </s-box>

              <s-box padding="base" borderWidth="base" borderRadius="base">
                <s-stack direction="block" gap="small-100">
                  <s-stack direction="inline" gap="small-100" alignItems="center">
                    <s-icon type="package" tone="subdued" />
                    <s-text fontWeight="semibold" tone="subdued">Active Bundles</s-text>
                  </s-stack>
                  <s-heading fontSize="large">{stats.activeBundleCount}</s-heading>
                  <s-stack direction="inline" gap="small-100" alignItems="center">
                    <s-badge tone="neutral">
                      {stats.bundleCount} total
                    </s-badge>
                    <s-text tone="subdued">live bundles</s-text>
                  </s-stack>
                </s-stack>
              </s-box>

              <s-box padding="base" borderWidth="base" borderRadius="base">
                <s-stack direction="block" gap="small-100">
                  <s-stack direction="inline" gap="small-100" alignItems="center">
                    <s-icon type="apps" tone="subdued" />
                    <s-text fontWeight="semibold" tone="subdued">Theme Embed</s-text>
                  </s-stack>
                  <s-heading fontSize="large">{themeEmbedEnabled ? "Active" : "Off"}</s-heading>
                  <s-stack direction="inline" gap="small-100" alignItems="center">
                    <s-badge tone="neutral">
                      {themeEmbedEnabled ? "Enabled" : "Disabled"}
                    </s-badge>
                    <s-text tone="subdued">storefront widget</s-text>
                  </s-stack>
                </s-stack>
              </s-box>
            </s-grid>
          </s-stack>
        </s-section>

        <s-grid gridTemplateColumns={isMobile ? "1fr" : "1fr 1fr"} gap="base" alignItems="start">
          <s-section heading="Welcome to ShopMatch">
            <s-stack direction="block" gap="base">
              <s-stack direction="inline" justifyContent="space-between" alignItems="center">
                <s-text tone="subdued">
                  Complete these setup steps to start converting shoppers.
                </s-text>
                <s-badge tone="neutral">
                  {completedSteps} of {checklist.length} done
                </s-badge>
              </s-stack>
              <s-progress
                accessibilityLabel="Setup progress"
                value={completedSteps}
                max={checklist.length}
                tone="neutral"
              />
              <s-stack direction="block" gap="small-100">
                {checklist.map((item) => (
                  <s-box key={item.label} padding="small-100" borderWidth="base" borderRadius="base">
                    <s-stack direction="inline" justifyContent="space-between" alignItems="center" gap="small-100">
                      <s-text fontWeight="semibold">{item.label}</s-text>
                      <s-stack direction="inline" gap="small-100" alignItems="center">
                        <s-badge tone={item.done ? "neutral" : "subdued"}>
                          {item.done ? "Done" : "Pending"}
                        </s-badge>
                        {item.href ? (
                          <s-button variant="secondary" href={item.href} target="_blank">
                            {item.actionLabel}
                          </s-button>
                        ) : (
                          <s-button variant="secondary" onClick={() => onNavigate(item.path)}>
                            {item.actionLabel}
                          </s-button>
                        )}
                      </s-stack>
                    </s-stack>
                  </s-box>
                ))}
              </s-stack>
            </s-stack>
          </s-section>

          <s-section heading="Quiz Mix">
            <s-stack direction="block" gap="base">
              <s-text tone="subdued">Breakdown of your quizzes by type.</s-text>
              {!quizMixData.length ? (
                <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
                  <s-text tone="subdued">Create a quiz to see your quiz mix.</s-text>
                </s-box>
              ) : (
                <s-box blockSize="260px">
                  <DonutChart data={quizMixData} legendPosition="bottom" isAnimated />
                </s-box>
              )}
            </s-stack>
          </s-section>
        </s-grid>

        <s-section heading="Recent Quizzes">
          <s-stack direction="block" gap="base">
            <s-text tone="subdued">Your latest quizzes and their current status.</s-text>
            {!quizzes.length ? (
              <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
                <s-stack direction="inline" justifyContent="space-between" alignItems="center">
                  <s-text tone="subdued">No quizzes created yet.</s-text>
                  <s-button variant="primary" onClick={() => onNavigate("/app/quizzes")}>
                    Create Quiz
                  </s-button>
                </s-stack>
              </s-box>
            ) : (
              <s-table>
                <s-table-header-row>
                  <s-table-header listSlot="primary">Title</s-table-header>
                  <s-table-header>Type</s-table-header>
                  <s-table-header>Questions</s-table-header>
                  <s-table-header>Status</s-table-header>
                  <s-table-header>Action</s-table-header>
                </s-table-header-row>
                <s-table-body>
                  {quizzes.slice(0, 5).map((q) => (
                    <s-table-row key={q._id}>
                      <s-table-cell><s-text fontWeight="semibold">{q.title}</s-text></s-table-cell>
                      <s-table-cell><s-badge tone="info">{formatTypeLabel(q.type)}</s-badge></s-table-cell>
                      <s-table-cell>{q.questions?.length || 0}</s-table-cell>
                      <s-table-cell>
                        <s-badge tone={q.isActive ? "success" : "warning"}>
                          {q.isActive ? "Active" : "Draft"}
                        </s-badge>
                      </s-table-cell>
                      <s-table-cell>
                        <s-button variant="secondary" onClick={() => onNavigate("/app/preview")}>
                          Preview
                        </s-button>
                      </s-table-cell>
                    </s-table-row>
                  ))}
                </s-table-body>
              </s-table>
            )}
          </s-stack>
        </s-section>

        <s-grid gridTemplateColumns={isMobile ? "1fr" : "1fr 1fr"} gap="base">
          <s-section heading="Active Bundles">
            <s-stack direction="block" gap="base">
              <s-text tone="subdued">Product bundles currently active in recommendations.</s-text>
              {!activeBundles.length ? (
                <s-box padding="base" borderWidth="base" borderRadius="base" background="subdued">
                  <s-text tone="subdued">No active bundles yet.</s-text>
                </s-box>
              ) : (
                <s-stack direction="block" gap="small-100">
                  {activeBundles.slice(0, 5).map((b) => (
                    <s-box key={b._id} padding="small-100" borderWidth="base" borderRadius="base">
                      <s-stack direction="inline" justifyContent="space-between" alignItems="center">
                        <s-text fontWeight="semibold">{b.title}</s-text>
                        <s-badge tone="success">Active</s-badge>
                      </s-stack>
                    </s-box>
                  ))}
                </s-stack>
              )}
            </s-stack>
          </s-section>

          <s-section heading="Module Status">
            <s-stack direction="block" gap="base">
              <s-text tone="subdued">Health of your ShopMatch storefront features.</s-text>
              <s-stack direction="block" gap="small-100">
                <s-box padding="small-100" borderWidth="base" borderRadius="base">
                  <s-stack direction="inline" justifyContent="space-between" alignItems="center">
                    <s-text fontWeight="semibold">Product Catalog</s-text>
                    <s-badge tone={stats.productCount > 0 ? "success" : "warning"}>
                      {stats.productCount > 0 ? "Synced" : "Needs Sync"}
                    </s-badge>
                  </s-stack>
                </s-box>
                <s-box padding="small-100" borderWidth="base" borderRadius="base">
                  <s-stack direction="inline" justifyContent="space-between" alignItems="center">
                    <s-text fontWeight="semibold">Quiz Engine</s-text>
                    <s-badge tone={stats.activeQuizCount > 0 ? "success" : "warning"}>
                      {stats.activeQuizCount > 0 ? "Live" : "No Active Quiz"}
                    </s-badge>
                  </s-stack>
                </s-box>
                <s-box padding="small-100" borderWidth="base" borderRadius="base">
                  <s-stack direction="inline" justifyContent="space-between" alignItems="center">
                    <s-text fontWeight="semibold">Theme Embed</s-text>
                    <s-badge tone={themeEmbedEnabled ? "success" : "critical"}>
                      {themeEmbedEnabled ? "Enabled" : "Disabled"}
                    </s-badge>
                  </s-stack>
                </s-box>
              </s-stack>
            </s-stack>
          </s-section>
        </s-grid>
      </s-stack>
    </s-page>
  );
}
