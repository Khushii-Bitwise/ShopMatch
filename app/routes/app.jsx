import { Outlet, useFetcher, useLoaderData, useRevalidator, useRouteError } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { AppProvider } from "@shopify/shopify-app-react-router/react";
import { authenticate } from "../shopify.server";
import ShopMatchApp from "../../src/App";

async function checkThemeEmbedEnabled(admin) {
  try {
    const response = await admin.graphql(
      `#graphql
        query getMainThemeSettings {
          themes(first: 1, roles: MAIN) {
            nodes {
              files(filenames: ["config/settings_data.json"], first: 1) {
                nodes {
                  body {
                    ... on OnlineStoreThemeFileBodyText {
                      content
                    }
                  }
                }
              }
            }
          }
        }`
    );
    const json = await response.json();
    const rawContent = json?.data?.themes?.nodes?.[0]?.files?.nodes?.[0]?.body?.content;
    if (!rawContent) return false;

    const cleaned = rawContent.replace(/^\s*\/\*[\s\S]*?\*\//, "").trim();
    const parsed = JSON.parse(cleaned);
    const blocks = parsed?.current?.blocks || {};

    return Object.values(blocks).some(
      (block) =>
        block &&
        typeof block.type === "string" &&
        (block.type.includes("/blocks/assistant/") &&
          (block.type.includes("shop-match") || block.type.includes("shopmatch-assistant"))) &&
        block.disabled === false
    );
  } catch (_err) {
    return false;
  }
}

export const loader = async ({ request }) => {
  const { admin, session } = await authenticate.admin(request);
  const themeEmbedEnabled = await checkThemeEmbedEnabled(admin);

  return {
    // eslint-disable-next-line no-undef
    apiKey: process.env.SHOPIFY_API_KEY || "",
    shop: session.shop,
    // eslint-disable-next-line no-undef
    backendUrl: process.env.BACKEND_URL || "http://localhost:5000",
    themeEmbedEnabled,
  };
};

export const action = async ({ request }) => {
  const { admin, session } = await authenticate.admin(request);
  // eslint-disable-next-line no-undef
  const backendUrl = (process.env.BACKEND_URL || "http://localhost:5000").replace(/\/$/, "");

  let hasNextPage = true;
  let cursor = null;
  let totalSynced = 0;

  while (hasNextPage) {
    const response = await admin.graphql(
      `#graphql
        query fetchProductsForShopMatch($cursor: String) {
          products(first: 250, after: $cursor) {
            pageInfo {
              hasNextPage
              endCursor
            }
            edges {
              node {
                id
                title
                handle
                description
                productType
                vendor
                tags
                status
                featuredImage {
                  url
                }
                variants(first: 1) {
                  edges {
                    node {
                      id
                      price
                    }
                  }
                }
              }
            }
          }
        }`,
      { variables: { cursor } }
    );

    const json = await response.json();
    const productsConnection = json?.data?.products;
    const edges = productsConnection?.edges || [];

    if (edges.length > 0) {
      const products = edges.map(({ node }) => ({
        shopifyProductId: node.id,
        title: node.title,
        handle: node.handle,
        description: node.description,
        productType: node.productType,
        vendor: node.vendor,
        tags: node.tags || [],
        status: (node.status || "ACTIVE").toLowerCase(),
        imageUrl: node.featuredImage?.url || "",
        defaultVariantId: node.variants?.edges?.[0]?.node?.id || "",
        price: Number(node.variants?.edges?.[0]?.node?.price || 0),
      }));

      const syncResponse = await fetch(`${backendUrl}/api/products/sync`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-shopify-shop-domain": session.shop,
        },
        body: JSON.stringify({ products }),
      });

      const syncData = await syncResponse.json().catch(() => ({}));
      if (!syncResponse.ok || syncData.ok === false) {
        return { ok: false, error: syncData.error || "Failed to sync products to backend" };
      }

      totalSynced += syncData.syncedCount ?? products.length;
    }

    hasNextPage = Boolean(productsConnection?.pageInfo?.hasNextPage);
    cursor = productsConnection?.pageInfo?.endCursor || null;

    if (hasNextPage && !cursor) {
      break;
    }
  }

  return { ok: true, syncedCount: totalSynced };
};

export default function App() {
  const { apiKey, shop, backendUrl, themeEmbedEnabled } = useLoaderData();
  const fetcher = useFetcher();
  const revalidator = useRevalidator();

  function handleSyncFromShopify() {
    fetcher.submit(null, { method: "post", action: "/app" });
  }

  return (
    <AppProvider apiKey={apiKey}>
      <s-app-nav>
        <s-link href="/app/catalog">Catalog &amp; Sync</s-link>
        <s-link href="/app/quizzes">Quiz Builder</s-link>
        <s-link href="/app/bundles">Bundles</s-link>
        <s-link href="/app/landing-pages">Landing Pages</s-link>
        <s-link href="/app/analytics">Analytics</s-link>
        <s-link href="/app/preview">Assistant Preview</s-link>
        <s-link href="/app/customization">Customization</s-link>
      </s-app-nav>
      <ShopMatchApp
        apiKey={apiKey}
        shop={shop}
        backendUrl={backendUrl}
        themeEmbedEnabled={themeEmbedEnabled}
        onRefreshThemeStatus={() => revalidator.revalidate()}
        onSyncFromShopify={handleSyncFromShopify}
        syncing={fetcher.state !== "idle"}
        syncResult={fetcher.data}
      />
      <Outlet />
    </AppProvider>
  );
}

export function ErrorBoundary() {
  return boundary.error(useRouteError());
}

export const headers = (headersArgs) => {
  return boundary.headers(headersArgs);
};
