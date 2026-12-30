import { useCallback, useEffect, useState } from "react";
import {
  Badge,
  BlockStack,
  Box,
  Button,
  Card,
  Icon,
  IndexTable,
  InlineGrid,
  InlineStack,
  Page,
  ProgressBar,
  Text,
} from "@shopify/polaris";
import {
  AppsIcon,
  PackageIcon,
  PlusCircleIcon,
  ProductIcon,
  QuestionCircleIcon,
  RefreshIcon,
} from "@shopify/polaris-icons";
import { DonutChart } from "@shopify/polaris-viz";
import StatusBanner from "../components/Common/StatusBanner";

export default function Dashboard({
  api,
  onNavigate,
  themeEmbedUrl,
  themeEmbedEnabled,
  onRefreshThemeStatus,
}) {
  const [stats, setStats] = useState({
    productCount: 0,
    quizCount: 0,
    activeQuizCount: 0,
    bundleCount: 0,
    activeBundleCount: 0,
    publishedLandingPageCount: 0,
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
      const [prodRes, quizRes, bundleRes, lpRes] = await Promise.all([
        api.getProducts(),
        api.getQuizzes(),
        api.getBundles().catch(() => ({ bundles: [] })),
        api.getLandingPages().catch(() => ({ landingPages: [] })),
      ]);
      const quizList = quizRes.quizzes || [];
      const bundleList = bundleRes.bundles || [];
      const lpList = lpRes.landingPages || [];
      setQuizzes(quizList);
      setBundles(bundleList);
      setStats({
        productCount: prodRes.total ?? prodRes.count ?? 0,
        quizCount: quizList.length,
        activeQuizCount: quizList.filter((q) => q.isActive).length,
        bundleCount: bundleList.length,
        activeBundleCount: bundleList.filter((b) => b.isActive).length,
        publishedLandingPageCount: lpList.filter(
          (lp) => lp.isPublished !== false && lp.isActive !== false
        ).length,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setRefreshing(false);
    }
  }, [api, onRefreshThemeStatus]);

  useEffect(() => {
    loadDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
      done: stats.publishedLandingPageCount > 0,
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

  const getTypeBadgeTone = (val) => {
    if (val === "product_finder") return "info";
    if (val === "gift_finder") return "success";
    if (val === "compatibility") return "attention";
    return "info";
  };

  const quizTypeCounts = quizzes.reduce((acc, q) => {
    const key = formatTypeLabel(q.type || "general");
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  const quizMixData = Object.entries(quizTypeCounts).map(([type, count]) => ({
    name: type,
    data: [{ key: type, value: count }],
  }));

  const activeBundles = bundles.filter((b) => b.isActive);
  const recentQuizzes = quizzes.slice(0, 5);

  return (
    <Page>
      <BlockStack gap="500">
        {/* Hero Header */}
        <Box paddingBlockEnd="200">
          <InlineStack align="space-between" blockAlign="center" gap="400" wrap>
            <BlockStack gap="100">
              <Text variant="headingXl" as="h1" fontWeight="bold">
                ShopMatch
              </Text>
              <Text variant="bodyMd" tone="subdued">
                Guide shoppers to the right products with interactive quizzes, bundles, and landing pages.
              </Text>
            </BlockStack>
            <InlineStack gap="200">
              <Button
                variant="secondary"
                icon={RefreshIcon}
                loading={refreshing}
                onClick={loadDashboard}
              >
                Refresh
              </Button>
              <Button
                variant="primary"
                icon={PlusCircleIcon}
                onClick={() => onNavigate("/app/quizzes")}
              >
                Create Quiz
              </Button>
            </InlineStack>
          </InlineStack>
        </Box>

        <StatusBanner tone="critical" message={error} onDismiss={() => setError("")} />

        {/* Store Overview */}
        <InlineGrid columns={{ xs: 1, sm: 2, md: 4 }} gap="400">
          <Card padding="400">
            <BlockStack gap="300">
              <InlineStack align="space-between" blockAlign="center" wrap={false}>
                <Box
                  padding="200"
                  borderRadius="200"
                  background="bg-fill-success-secondary"
                >
                  <Icon source={ProductIcon} tone="success" />
                </Box>
                <Badge tone={stats.productCount > 0 ? "success" : "attention"}>
                  {stats.productCount > 0 ? "Synced" : "Pending"}
                </Badge>
              </InlineStack>
              <Text variant="headingXl" as="p" fontWeight="bold">
                {stats.productCount}
              </Text>
              <BlockStack gap="050">
                <Text variant="bodyMd" fontWeight="semibold">
                  Products Synced
                </Text>
                <Text variant="bodySm" tone="subdued">
                  ready for quizzes
                </Text>
              </BlockStack>
            </BlockStack>
          </Card>

          <Card padding="400">
            <BlockStack gap="300">
              <InlineStack align="space-between" blockAlign="center" wrap={false}>
                <Box
                  padding="200"
                  borderRadius="200"
                  background="bg-fill-info-secondary"
                >
                  <Icon source={QuestionCircleIcon} tone="info" />
                </Box>
                <Badge tone="info">{stats.quizCount} total</Badge>
              </InlineStack>
              <Text variant="headingXl" as="p" fontWeight="bold">
                {stats.activeQuizCount}
              </Text>
              <BlockStack gap="050">
                <Text variant="bodyMd" fontWeight="semibold">
                  Active Quizzes
                </Text>
                <Text variant="bodySm" tone="subdued">
                  published quizzes
                </Text>
              </BlockStack>
            </BlockStack>
          </Card>

          <Card padding="400">
            <BlockStack gap="300">
              <InlineStack align="space-between" blockAlign="center" wrap={false}>
                <Box
                  padding="200"
                  borderRadius="200"
                  background="bg-fill-warning-secondary"
                >
                  <Icon source={PackageIcon} tone="warning" />
                </Box>
                <Badge tone="info">{stats.bundleCount} total</Badge>
              </InlineStack>
              <Text variant="headingXl" as="p" fontWeight="bold">
                {stats.activeBundleCount}
              </Text>
              <BlockStack gap="050">
                <Text variant="bodyMd" fontWeight="semibold">
                  Active Bundles
                </Text>
                <Text variant="bodySm" tone="subdued">
                  live bundles
                </Text>
              </BlockStack>
            </BlockStack>
          </Card>

          <Card padding="400">
            <BlockStack gap="300">
              <InlineStack align="space-between" blockAlign="center" wrap={false}>
                <Box
                  padding="200"
                  borderRadius="200"
                  background="bg-fill-magic-secondary"
                >
                  <Icon source={AppsIcon} tone="magic" />
                </Box>
                <Badge tone={themeEmbedEnabled ? "success" : "critical"}>
                  {themeEmbedEnabled ? "Enabled" : "Disabled"}
                </Badge>
              </InlineStack>
              <Text variant="headingXl" as="p" fontWeight="bold">
                {themeEmbedEnabled ? "Active" : "Off"}
              </Text>
              <BlockStack gap="050">
                <Text variant="bodyMd" fontWeight="semibold">
                  Theme Embed
                </Text>
                <Text variant="bodySm" tone="subdued">
                  storefront widget
                </Text>
              </BlockStack>
            </BlockStack>
          </Card>
        </InlineGrid>

        {/* Welcome to ShopMatch & Quiz Mix */}
        <InlineGrid columns={{ xs: 1, lg: 2 }} gap="400">
          <Card padding="400">
            <BlockStack gap="300">
              <InlineStack align="space-between" blockAlign="center" gap="200">
                <Text variant="headingMd" as="h2" fontWeight="semibold">
                  Welcome to ShopMatch
                </Text>
                <Badge tone="info">
                  {completedSteps} of {checklist.length} done
                </Badge>
              </InlineStack>
              <Text variant="bodySm" tone="subdued">
                Complete these setup steps to start converting shoppers.
              </Text>
              <ProgressBar
                progress={(completedSteps / checklist.length) * 100}
                size="small"
                tone="primary"
              />
              <BlockStack gap="200">
                {checklist.map((item) => (
                  <Box
                    key={item.label}
                    padding="300"
                    borderWidth="025"
                    borderColor="border"
                    borderRadius="200"
                  >
                    <InlineStack align="space-between" blockAlign="center" gap="300" wrap={false}>
                      <Text variant="bodyMd" fontWeight="semibold">
                        {item.label}
                      </Text>
                      <InlineStack gap="200" blockAlign="center" wrap={false}>
                        <Badge tone={item.done ? "success" : "attention"}>
                          {item.done ? "Done" : "Pending"}
                        </Badge>
                        {item.href ? (
                          <Button size="slim" url={item.href} external>
                            {item.actionLabel}
                          </Button>
                        ) : (
                          <Button size="slim" onClick={() => onNavigate(item.path)}>
                            {item.actionLabel}
                          </Button>
                        )}
                      </InlineStack>
                    </InlineStack>
                  </Box>
                ))}
              </BlockStack>
            </BlockStack>
          </Card>

          <Card padding="400">
            <BlockStack gap="400">
              <BlockStack gap="100">
                <Text variant="headingMd" as="h2" fontWeight="semibold">
                  Quiz Mix
                </Text>
                <Text variant="bodySm" tone="subdued">
                  Breakdown of your quizzes by type.
                </Text>
              </BlockStack>
              {!quizMixData.length ? (
                <Box
                  padding="400"
                  background="bg-surface-secondary"
                  borderRadius="200"
                >
                  <Text variant="bodyMd" tone="subdued">
                    Create a quiz to see your quiz mix.
                  </Text>
                </Box>
              ) : (
                <Box minHeight="220px">
                  <DonutChart data={quizMixData} legendPosition="right" />
                </Box>
              )}
            </BlockStack>
          </Card>
        </InlineGrid>

        {/* Recent Quizzes */}
        <Card padding="400">
          <BlockStack gap="300">
            <InlineStack align="space-between" blockAlign="center" gap="200">
              <BlockStack gap="100">
                <Text variant="headingMd" as="h2" fontWeight="semibold">
                  Recent Quizzes
                </Text>
                <Text variant="bodySm" tone="subdued">
                  {quizzes.length > 5
                    ? `Showing latest 5 of ${quizzes.length} quizzes.`
                    : "Your latest quizzes and their current status."}
                </Text>
              </BlockStack>
              {quizzes.length > 5 ? (
                <Button size="slim" onClick={() => onNavigate("/app/quizzes")}>
                  View all
                </Button>
              ) : null}
            </InlineStack>

            {!recentQuizzes.length ? (
              <Box
                padding="400"
                background="bg-surface-secondary"
                borderRadius="200"
              >
                <InlineStack align="space-between" blockAlign="center">
                  <Text variant="bodyMd" tone="subdued">
                    No quizzes created yet.
                  </Text>
                  <Button variant="primary" onClick={() => onNavigate("/app/quizzes")}>
                    Create Quiz
                  </Button>
                </InlineStack>
              </Box>
            ) : (
              <IndexTable
                resourceName={{ singular: "quiz", plural: "quizzes" }}
                itemCount={recentQuizzes.length}
                selectable={false}
                headings={[
                  { title: "Title" },
                  { title: "Type" },
                  { title: "Questions" },
                  { title: "Status" },
                  { title: "Action" },
                ]}
              >
                {recentQuizzes.map((q, index) => (
                  <IndexTable.Row id={q._id} key={q._id} position={index}>
                    <IndexTable.Cell>
                      <Text variant="bodyMd" fontWeight="semibold">
                        {q.title}
                      </Text>
                    </IndexTable.Cell>
                    <IndexTable.Cell>
                      <Badge tone={getTypeBadgeTone(q.type)}>
                        {formatTypeLabel(q.type)}
                      </Badge>
                    </IndexTable.Cell>
                    <IndexTable.Cell>{q.questions?.length || 0}</IndexTable.Cell>
                    <IndexTable.Cell>
                      <Badge tone={q.isActive ? "success" : "attention"}>
                        {q.isActive ? "Active" : "Draft"}
                      </Badge>
                    </IndexTable.Cell>
                    <IndexTable.Cell>
                      <Button size="slim" onClick={() => onNavigate("/app/preview")}>
                        Preview
                      </Button>
                    </IndexTable.Cell>
                  </IndexTable.Row>
                ))}
              </IndexTable>
            )}
          </BlockStack>
        </Card>

        {/* Active Bundles & Module Status */}
        <InlineGrid columns={{ xs: 1, lg: 2 }} gap="400">
          <Card padding="400">
            <BlockStack gap="300">
              <InlineStack align="space-between" blockAlign="center" gap="200">
                <BlockStack gap="100">
                  <Text variant="headingMd" as="h2" fontWeight="semibold">
                    Active Bundles
                  </Text>
                  <Text variant="bodySm" tone="subdued">
                    {activeBundles.length > 5
                      ? `Showing top 5 of ${activeBundles.length} active bundles.`
                      : "Product bundles currently active in recommendations."}
                  </Text>
                </BlockStack>
                {activeBundles.length > 5 ? (
                  <Button size="slim" onClick={() => onNavigate("/app/bundles")}>
                    View all
                  </Button>
                ) : null}
              </InlineStack>

              {!activeBundles.length ? (
                <Box
                  padding="400"
                  background="bg-surface-secondary"
                  borderRadius="200"
                >
                  <Text variant="bodyMd" tone="subdued">
                    No active bundles yet.
                  </Text>
                </Box>
              ) : (
                <BlockStack gap="200">
                  {activeBundles.slice(0, 5).map((b) => (
                    <Box
                      key={b._id}
                      padding="300"
                      borderWidth="025"
                      borderColor="border"
                      borderRadius="200"
                    >
                      <InlineStack align="space-between" blockAlign="center">
                        <Text variant="bodyMd" fontWeight="semibold">
                          {b.title}
                        </Text>
                        <Badge tone="success">Active</Badge>
                      </InlineStack>
                    </Box>
                  ))}
                </BlockStack>
              )}
            </BlockStack>
          </Card>

          <Card padding="400">
            <BlockStack gap="300">
              <BlockStack gap="100">
                <Text variant="headingMd" as="h2" fontWeight="semibold">
                  Module Status
                </Text>
                <Text variant="bodySm" tone="subdued">
                  Health of your ShopMatch storefront features.
                </Text>
              </BlockStack>

              <BlockStack gap="200">
                <Box
                  padding="300"
                  borderWidth="025"
                  borderColor="border"
                  borderRadius="200"
                >
                  <InlineStack align="space-between" blockAlign="center">
                    <Text variant="bodyMd" fontWeight="semibold">
                      Product Catalog
                    </Text>
                    <Badge tone={stats.productCount > 0 ? "success" : "attention"}>
                      {stats.productCount > 0 ? "Synced" : "Needs Sync"}
                    </Badge>
                  </InlineStack>
                </Box>
                <Box
                  padding="300"
                  borderWidth="025"
                  borderColor="border"
                  borderRadius="200"
                >
                  <InlineStack align="space-between" blockAlign="center">
                    <Text variant="bodyMd" fontWeight="semibold">
                      Quiz Engine
                    </Text>
                    <Badge tone={stats.activeQuizCount > 0 ? "success" : "attention"}>
                      {stats.activeQuizCount > 0 ? "Live" : "No Active Quiz"}
                    </Badge>
                  </InlineStack>
                </Box>
                <Box
                  padding="300"
                  borderWidth="025"
                  borderColor="border"
                  borderRadius="200"
                >
                  <InlineStack align="space-between" blockAlign="center">
                    <Text variant="bodyMd" fontWeight="semibold">
                      Theme Embed
                    </Text>
                    <Badge tone={themeEmbedEnabled ? "success" : "critical"}>
                      {themeEmbedEnabled ? "Enabled" : "Disabled"}
                    </Badge>
                  </InlineStack>
                </Box>
              </BlockStack>
            </BlockStack>
          </Card>
        </InlineGrid>
      </BlockStack>
    </Page>
  );
}
