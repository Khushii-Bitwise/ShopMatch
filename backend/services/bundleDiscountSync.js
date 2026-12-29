const DISCOUNT_TITLE = "ShopMatch Bundle Discounts";
const FUNCTION_HANDLE = "shopmatch-bundle-discount";

export async function syncBundleDiscountsToShopify(admin, shop, backendUrl) {
  try {
    const res = await fetch(`${backendUrl}/api/bundles?activeOnly=true`, {
      headers: { "x-shopify-shop-domain": shop },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) return;

    const payload = (data.bundles || [])
      .filter((b) => b.discountType !== "none" && Number(b.discountValue) > 0)
      .map((b) => ({
        title: b.title,
        productIds: (b.products || []).map((p) => p.shopifyProductId).filter(Boolean),
        discountType: b.discountType,
        discountValue: Number(b.discountValue) || 0,
      }))
      .filter((b) => b.productIds.length >= 2);

    const lookupRes = await admin.graphql(
      `#graphql
        query getShopMatchBundleDiscount {
          discountNodes(first: 10, query: "title:'${DISCOUNT_TITLE}'") {
            nodes {
              id
              metafield(namespace: "$app:shopmatch", key: "bundles") {
                id
              }
            }
          }
        }`
    );
    const lookupJson = await lookupRes.json();
    const existing = lookupJson?.data?.discountNodes?.nodes?.[0] || null;

    if (existing?.id) {
      const metafieldInput = {
        namespace: "$app:shopmatch",
        key: "bundles",
        type: "json",
        value: JSON.stringify(payload),
      };
      if (existing.metafield?.id) {
        metafieldInput.id = existing.metafield.id;
      }

      await admin.graphql(
        `#graphql
          mutation updateShopMatchBundleDiscount($id: ID!, $automaticAppDiscount: DiscountAutomaticAppInput!) {
            discountAutomaticAppUpdate(id: $id, automaticAppDiscount: $automaticAppDiscount) {
              userErrors {
                field
                message
              }
            }
          }`,
        {
          variables: {
            id: existing.id,
            automaticAppDiscount: {
              title: DISCOUNT_TITLE,
              metafields: [metafieldInput],
            },
          },
        }
      );
      return;
    }

    if (!payload.length) return;

    await admin.graphql(
      `#graphql
        mutation createShopMatchBundleDiscount($automaticAppDiscount: DiscountAutomaticAppInput!) {
          discountAutomaticAppCreate(automaticAppDiscount: $automaticAppDiscount) {
            userErrors {
              field
              message
            }
          }
        }`,
      {
        variables: {
          automaticAppDiscount: {
            title: DISCOUNT_TITLE,
            functionHandle: FUNCTION_HANDLE,
            discountClasses: ["PRODUCT"],
            startsAt: new Date().toISOString(),
            metafields: [
              {
                namespace: "$app:shopmatch",
                key: "bundles",
                type: "json",
                value: JSON.stringify(payload),
              },
            ],
          },
        },
      }
    );
  } catch (err) {
    console.error("Failed to sync bundle discounts to Shopify:", err?.message || err);
  }
}
