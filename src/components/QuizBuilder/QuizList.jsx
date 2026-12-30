import {
  Badge,
  BlockStack,
  Box,
  Button,
  Card,
  IndexTable,
  InlineStack,
  Text,
} from "@shopify/polaris";

const QUIZ_TYPE_LABELS = {
  product_finder: "Product Finder",
  gift_finder: "Smart Gift Finder",
  compatibility: "Compatibility Checker",
};

function getTypeBadgeTone(type) {
  if (type === "product_finder") return "info";
  if (type === "gift_finder") return "success";
  if (type === "compatibility") return "attention";
  return "info";
}

export default function QuizList({ quizzes, onEdit, onPreview, onDelete, onCreateNew }) {
  return (
    <BlockStack gap="300">
      <Text variant="headingMd" as="h2" fontWeight="semibold">
        Your Quizzes
      </Text>
      <Card padding="400">
        {!quizzes.length ? (
          <Box
            padding="400"
            background="bg-surface-secondary"
            borderRadius="200"
          >
            <BlockStack gap="300">
              <Text variant="bodyMd" tone="subdued">
                No quizzes created yet. Click &quot;Create Quiz&quot; to build your first interactive quiz.
              </Text>
              <Box>
                <Button variant="primary" onClick={onCreateNew}>
                  Create First Quiz
                </Button>
              </Box>
            </BlockStack>
          </Box>
        ) : (
          <IndexTable
            resourceName={{ singular: "quiz", plural: "quizzes" }}
            itemCount={quizzes.length}
            selectable={false}
            headings={[
              { title: "Title" },
              { title: "Type" },
              { title: "Questions" },
              { title: "Status" },
              { title: "Actions" },
            ]}
          >
            {quizzes.map((quiz, index) => (
              <IndexTable.Row id={quiz._id} key={quiz._id} position={index}>
                <IndexTable.Cell>
                  <Text variant="bodyMd" fontWeight="semibold">
                    {quiz.title}
                  </Text>
                </IndexTable.Cell>
                <IndexTable.Cell>
                  <Badge tone={getTypeBadgeTone(quiz.type)}>
                    {QUIZ_TYPE_LABELS[quiz.type] || quiz.type}
                  </Badge>
                </IndexTable.Cell>
                <IndexTable.Cell>
                  <Text variant="bodyMd">{(quiz.questions || []).length}</Text>
                </IndexTable.Cell>
                <IndexTable.Cell>
                  <Badge tone={quiz.isActive ? "success" : "attention"}>
                    {quiz.isActive ? "Active" : "Draft"}
                  </Badge>
                </IndexTable.Cell>
                <IndexTable.Cell>
                  <InlineStack gap="200" wrap={false}>
                    <Button size="slim" onClick={() => onPreview(quiz)}>
                      Preview
                    </Button>
                    <Button size="slim" onClick={() => onEdit(quiz)}>
                      Edit
                    </Button>
                    <Button
                      size="slim"
                      tone="critical"
                      variant="secondary"
                      onClick={() => onDelete(quiz)}
                    >
                      Delete
                    </Button>
                  </InlineStack>
                </IndexTable.Cell>
              </IndexTable.Row>
            ))}
          </IndexTable>
        )}
      </Card>
    </BlockStack>
  );
}
