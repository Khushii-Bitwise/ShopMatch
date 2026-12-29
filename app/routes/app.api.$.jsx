import { authenticate } from "../shopify.server";
import { syncBundleDiscountsToShopify } from "../../backend/services/bundleDiscountSync";

function getBackendUrl() {
  // eslint-disable-next-line no-undef
  return (process.env.BACKEND_URL || "http://localhost:5000").replace(/\/$/, "");
}

async function handleImageUpload(request, admin) {
  try {
    const formData = await request.formData();
  const file = formData.get("file");
  if (!file || typeof file === "string") {
    return Response.json({ ok: false, error: "Image file is required." }, { status: 400 });
  }
  const filename = file.name || "hero-image.png";
  const mimeType = file.type || "image/png";
  const fileSize = String(file.size || 0);

  const stageRes = await admin.graphql(
    `#graphql
      mutation stagedUploadsCreate($input: [StagedUploadInput!]!) {
        stagedUploadsCreate(input: $input) {
          stagedTargets {
            url
            resourceUrl
            parameters { name value }
          }
          userErrors { field message }
        }
      }`,
    {
      variables: {
        input: [{ resource: "IMAGE", filename, mimeType, fileSize, httpMethod: "POST" }],
      },
    }
  );
  const stageJson = await stageRes.json();
  const stageData = stageJson?.data?.stagedUploadsCreate;
  if (stageData?.userErrors?.length || !stageData?.stagedTargets?.length) {
    return Response.json(
      { ok: false, error: stageData?.userErrors?.[0]?.message || "Staged upload failed." },
      { status: 400 }
    );
  }
  const target = stageData.stagedTargets[0];
  const uploadForm = new FormData();
  for (const p of target.parameters || []) {
    uploadForm.append(p.name, p.value);
  }
  uploadForm.append("file", file);
  const uploadRes = await fetch(target.url, { method: "POST", body: uploadForm });
  if (!uploadRes.ok) {
    return Response.json({ ok: false, error: "Failed to upload file to Shopify." }, { status: 502 });
  }

  const createRes = await admin.graphql(
    `#graphql
      mutation fileCreate($files: [FileCreateInput!]!) {
        fileCreate(files: $files) {
          files {
            id
            ... on MediaImage { image { url } }
          }
          userErrors { field message }
        }
      }`,
    {
      variables: {
        files: [{ originalSource: target.resourceUrl, contentType: "IMAGE", alt: filename }],
      },
    }
  );
  const createJson = await createRes.json();
  const createData = createJson?.data?.fileCreate;
  if (createData?.userErrors?.length || !createData?.files?.length) {
    return Response.json(
      { ok: false, error: createData?.userErrors?.[0]?.message || "File creation failed." },
      { status: 400 }
    );
  }

  const fileNode = createData.files[0];
  let imageUrl = fileNode?.image?.url || "";
  for (let i = 0; i < 6 && !imageUrl && fileNode?.id; i++) {
    await new Promise((r) => setTimeout(r, 600));
    const pollRes = await admin.graphql(
      `#graphql
        query getMediaImage($id: ID!) {
          node(id: $id) {
            ... on MediaImage { image { url } }
          }
        }`,
      { variables: { id: fileNode.id } }
    );
    const pollJson = await pollRes.json();
    imageUrl = pollJson?.data?.node?.image?.url || "";
  }

    return Response.json({ ok: true, url: imageUrl || target.resourceUrl });
  } catch (err) {
    return Response.json({ ok: false, error: err?.message || "Image upload failed." }, { status: 500 });
  }
}

async function forwardToBackend(request, params) {
  const { admin, session } = await authenticate.admin(request);
  const url = new URL(request.url);
  const subpath = params["*"] || "";
  if (subpath === "upload-image" && request.method === "POST") {
    return handleImageUpload(request, admin);
  }
  const targetUrl = `${getBackendUrl()}/api/${subpath}${url.search}`;

  const headers = {
    "x-shopify-shop-domain": session.shop,
  };

  const fetchOptions = {
    method: request.method,
    headers,
  };

  if (request.method !== "GET" && request.method !== "HEAD") {
    const bodyText = await request.text();
    if (bodyText) {
      headers["Content-Type"] = "application/json";
      fetchOptions.body = bodyText;
    }
  }

  const res = await fetch(targetUrl, fetchOptions);
  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("text/csv")) {
    const csvText = await res.text();
    return new Response(csvText, {
      status: res.status,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="shopmatch-analytics.csv"',
      },
    });
  }
  const data = await res.json().catch(() => ({ ok: false, error: "Invalid backend response" }));
  if (res.ok && request.method !== "GET" && subpath.startsWith("bundles")) {
    await syncBundleDiscountsToShopify(admin, session.shop, getBackendUrl());
  }
  return Response.json(data, { status: res.status });
}

export const loader = async ({ request, params }) => {
  return forwardToBackend(request, params);
};

export const action = async ({ request, params }) => {
  return forwardToBackend(request, params);
};
