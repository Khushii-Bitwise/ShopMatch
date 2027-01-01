import { useMemo, useState } from "react";
import {
  ActionList,
  Badge,
  BlockStack,
  Box,
  Button,
  Card,
  Icon,
  IndexTable,
  InlineGrid,
  InlineStack,
  Popover,
  Tabs,
  Text,
  TextField,
} from "@shopify/polaris";
import {
  CashDollarIcon,
  ChartVerticalIcon,
  CheckIcon,
  MenuHorizontalIcon,
  OrderIcon,
  SearchIcon,
  ViewIcon,
} from "@shopify/polaris-icons";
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
  const [activeMenuId, setActiveMenuId] = useState(null);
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
    <BlockStack gap="500">
      <InlineGrid columns={{ xs: 1, sm: 2, md: 5 }} gap="300">
        <Card padding="300">
          <BlockStack gap="150">
            <InlineStack gap="200" blockAlign="center">
              <Box padding="100" borderRadius="200" background="bg-surface-secondary">
                <Icon source={ViewIcon} tone="info" />
              </Box>
              <Text variant="bodySm" fontWeight="semibold" tone="subdued">
                Views
              </Text>
            </InlineStack>
            <Text variant="headingLg" as="p" fontWeight="bold">
              {stats.views}
            </Text>
          </BlockStack>
        </Card>
        <Card padding="300">
          <BlockStack gap="150">
            <InlineStack gap="200" blockAlign="center">
              <Box padding="100" borderRadius="200" background="bg-surface-secondary">
                <Icon source={CheckIcon} tone="success" />
              </Box>
              <Text variant="bodySm" fontWeight="semibold" tone="subdued">
                Quiz completions
              </Text>
            </InlineStack>
            <Text variant="headingLg" as="p" fontWeight="bold">
              {stats.completions}
            </Text>
          </BlockStack>
        </Card>
        <Card padding="300">
          <BlockStack gap="150">
            <InlineStack gap="200" blockAlign="center">
              <Box padding="100" borderRadius="200" background="bg-surface-secondary">
                <Icon source={OrderIcon} tone="attention" />
              </Box>
              <Text variant="bodySm" fontWeight="semibold" tone="subdued">
                Orders
              </Text>
            </InlineStack>
            <Text variant="headingLg" as="p" fontWeight="bold">
              {stats.orders}
            </Text>
          </BlockStack>
        </Card>
        <Card padding="300">
          <BlockStack gap="150">
            <InlineStack gap="200" blockAlign="center">
              <Box padding="100" borderRadius="200" background="bg-surface-secondary">
                <Icon source={CashDollarIcon} tone="success" />
              </Box>
              <Text variant="bodySm" fontWeight="semibold" tone="subdued">
                Revenue
              </Text>
            </InlineStack>
            <Text variant="headingLg" as="p" fontWeight="bold">
              {formatMoney(stats.revenue, stats.currency)}
            </Text>
          </BlockStack>
        </Card>
        <Card padding="300">
          <BlockStack gap="150">
            <InlineStack gap="200" blockAlign="center">
              <Box padding="100" borderRadius="200" background="bg-surface-secondary">
                <Icon source={ChartVerticalIcon} tone="info" />
              </Box>
              <Text variant="bodySm" fontWeight="semibold" tone="subdued">
                Conversion rate
              </Text>
            </InlineStack>
            <Text variant="headingLg" as="p" fontWeight="bold">
              {stats.cvr}
            </Text>
          </BlockStack>
        </Card>
      </InlineGrid>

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
          <Card padding="400">
            <BlockStack gap="400">
              <InlineStack align="space-between" blockAlign="center" gap="300" wrap>
                <Tabs
                  tabs={SOURCE_FILTERS.map((f) => ({ id: f.key, content: f.label }))}
                  selected={SOURCE_FILTERS.findIndex((f) => f.key === sourceFilter)}
                  onSelect={(idx) => setSourceFilter(SOURCE_FILTERS[idx]?.key || "all")}
                />
                <Box minWidth="220px">
                  <TextField
                    label="Search landing pages"
                    labelHidden
                    placeholder="Search landing pages..."
                    prefix={<Icon source={SearchIcon} />}
                    autoComplete="off"
                    value={search}
                    onChange={setSearch}
                  />
                </Box>
              </InlineStack>

              <IndexTable
                resourceName={{ singular: "landing page", plural: "landing pages" }}
                itemCount={filteredPages.length}
                selectable={false}
                headings={[
                  { title: "Page" },
                  { title: "Source" },
                  { title: "Status" },
                  { title: "Views" },
                  { title: "Completed" },
                  { title: "Orders" },
                  { title: "Revenue" },
                  { title: "CVR" },
                  { title: "Actions" },
                ]}
              >
                {filteredPages.map((page, index) => (
                  <IndexTable.Row id={page._id} key={page._id} position={index}>
                    <IndexTable.Cell>
                      <BlockStack gap="100">
                        <Text variant="bodyMd" fontWeight="semibold">
                          {page.title}
                        </Text>
                        <Text variant="bodySm" tone="subdued">
                          {page.quizId?.title || "—"}
                        </Text>
                      </BlockStack>
                    </IndexTable.Cell>
                    <IndexTable.Cell>
                      <Text variant="bodySm">
                        {SOURCE_LABELS[page.campaignSource] || page.campaignSource}
                      </Text>
                    </IndexTable.Cell>
                    <IndexTable.Cell>
                      <Badge tone={page.isActive ? "success" : "attention"}>
                        {page.isActive ? "Active" : "Draft"}
                      </Badge>
                    </IndexTable.Cell>
                    <IndexTable.Cell>
                      <Text variant="bodySm">{page.uniqueViews ?? page.views ?? 0}</Text>
                    </IndexTable.Cell>
                    <IndexTable.Cell>
                      <Text variant="bodySm">{page.quizCompletions || 0}</Text>
                    </IndexTable.Cell>
                    <IndexTable.Cell>
                      <Text variant="bodySm">{page.orders || 0}</Text>
                    </IndexTable.Cell>
                    <IndexTable.Cell>
                      <Text variant="bodySm">
                        {formatMoney(page.revenue || 0, page.currency)}
                      </Text>
                    </IndexTable.Cell>
                    <IndexTable.Cell>
                      <Text variant="bodySm">
                        {Number(page.uniqueViews ?? page.views ?? 0) > 0
                          ? `${page.conversionRate || 0}%`
                          : "—"}
                      </Text>
                    </IndexTable.Cell>
                    <IndexTable.Cell>
                      <InlineStack gap="150" wrap={false} blockAlign="center">
                        <Button size="slim" onClick={() => handleCopy(page)}>
                          {copiedId === page._id ? "Copied!" : "Copy ad URL"}
                        </Button>
                        <Popover
                          active={activeMenuId === page._id}
                          activator={
                            <Button
                              size="slim"
                              icon={MenuHorizontalIcon}
                              accessibilityLabel="More actions"
                              onClick={() =>
                                setActiveMenuId((prev) => (prev === page._id ? null : page._id))
                              }
                            />
                          }
                          onClose={() => setActiveMenuId(null)}
                        >
                          <ActionList
                            items={[
                              {
                                content: "Preview",
                                url: getCampaignUrl(page, false),
                                external: true,
                                onAction: () => setActiveMenuId(null),
                              },
                              {
                                content: "Edit",
                                onAction: () => {
                                  setActiveMenuId(null);
                                  onEdit(page);
                                },
                              },
                              {
                                content: "Delete",
                                destructive: true,
                                onAction: () => {
                                  setActiveMenuId(null);
                                  onDelete(page);
                                },
                              },
                            ]}
                          />
                        </Popover>
                      </InlineStack>
                    </IndexTable.Cell>
                  </IndexTable.Row>
                ))}
              </IndexTable>
            </BlockStack>
          </Card>
        )}
      </s-section>

      <Box paddingBlockStart="100">
        <Text variant="bodySm" tone="subdued">
          Paste a page&apos;s ad URL as the destination URL in your Facebook, Instagram or Google ad.
        </Text>
      </Box>
    </BlockStack>
  );
}
