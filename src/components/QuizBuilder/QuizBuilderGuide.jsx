import { BlockStack, Card, Divider, Text } from "@shopify/polaris";

export default function QuizBuilderGuide() {
  return (
    <Card padding="400">
      <BlockStack gap="300">
        <Text variant="headingMd" as="h2" fontWeight="semibold">
          How to Build a Quiz
        </Text>

        <BlockStack gap="100">
          <Text variant="bodyMd" fontWeight="semibold">
            1. Quiz Details
          </Text>
          <Text variant="bodySm" tone="subdued">
            Enter a title, choose the quiz type (Product Finder, Gift Finder, or Compatibility), and keep it Active to publish.
          </Text>
        </BlockStack>

        <Divider />

        <BlockStack gap="100">
          <Text variant="bodyMd" fontWeight="semibold">
            2. Match Tags (For Match Score)
          </Text>
          <Text variant="bodySm" tone="subdued">
            Add comma-separated tags on each option (e.g. In-Ear, Neckband) that match your synced product tags in Catalog &amp; Sync.
          </Text>
        </BlockStack>

        <Divider />

        <BlockStack gap="100">
          <Text variant="bodyMd" fontWeight="semibold">
            3. Budget, Compatibility &amp; Gift Questions
          </Text>
          <Text variant="bodySm" tone="subdued">
            Use &quot;Budget Range (Price Filter)&quot; for Min/Max price, &quot;Compatibility Check&quot; for Compatible With, and &quot;Gift Occasion&quot; for Gift Occasions in Catalog &amp; Sync.
          </Text>
        </BlockStack>

        <Divider />

        <BlockStack gap="100">
          <Text variant="bodyMd" fontWeight="semibold">
            4. Branching &amp; Preview
          </Text>
          <Text variant="bodySm" tone="subdued">
            Optionally jump to a specific question per answer, then save and click Preview to test live Match Scores.
          </Text>
        </BlockStack>
      </BlockStack>
    </Card>
  );
}
