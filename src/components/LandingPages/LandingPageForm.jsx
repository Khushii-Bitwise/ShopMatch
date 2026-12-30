import { useEffect, useMemo, useRef, useState } from "react";
import {
  BlockStack,
  Box,
  Button,
  Card,
  InlineStack,
  Text,
  Thumbnail,
} from "@shopify/polaris";
import { useIsMobile } from "../../hooks/useIsMobile";

function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function isValidHeroImageUrl(url) {
  const val = String(url || "").trim();
  if (!val) return true;
  if (!/^https:\/\//i.test(val)) return false;
  try {
    const parsed = new URL(val);
    if (parsed.hostname.toLowerCase().includes("cdn.shopify.com")) return true;
    return /\.(jpg|jpeg|png|webp|gif)(\?.*)?$/i.test(parsed.pathname);
  } catch {
    return false;
  }
}

export default function LandingPageForm({
  initialPage,
  quizzes,
  saving,
  onSave,
  onCancel,
  onDirtyChange,
  onRegisterSave,
}) {
  const isMobile = useIsMobile();
  const isEditing = Boolean(initialPage?._id);
  const [title, setTitle] = useState(initialPage?.title || "");
  const [slug, setSlug] = useState(initialPage?.slug || "");
  const [slugTouched, setSlugTouched] = useState(Boolean(initialPage?.slug));
  const [campaignSource, setCampaignSource] = useState(
    initialPage?.campaignSource || "facebook"
  );
  const [quizId, setQuizId] = useState(
    initialPage?.quizId?._id || initialPage?.quizId || ""
  );
  const [headline, setHeadline] = useState(initialPage?.headline || "");
  const [subheadline, setSubheadline] = useState(initialPage?.subheadline || "");
  const [ctaLabel, setCtaLabel] = useState(initialPage?.ctaLabel || "Find My Match");
  const [heroImageUrl, setHeroImageUrl] = useState(initialPage?.heroImageUrl || "");
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef(null);
  const [offerText, setOfferText] = useState(initialPage?.offerText || "");
  const [trustText, setTrustText] = useState(
    initialPage?.trustText !== undefined
      ? initialPage.trustText
      : "Tailored For You • Instant Match • Secure Checkout"
  );
  const [isActive, setIsActive] = useState(
    initialPage?.isActive !== undefined ? initialPage.isActive : true
  );
  const [heroImageError, setHeroImageError] = useState(() =>
    initialPage?.heroImageUrl && !isValidHeroImageUrl(initialPage.heroImageUrl)
      ? "Hero image URL must start with https:// and be a .jpg, .jpeg, .png, .webp, .gif, or cdn.shopify.com URL."
      : ""
  );
  const [slugError, setSlugError] = useState(() => {
    if (!initialPage?._id) return "";
    const s = slugify(initialPage.slug || "");
    return !s || s.length < 3 || !/^[a-z0-9-]+$/.test(s)
      ? "Slug must be at least 3 characters (a-z, 0-9, hyphen)."
      : "";
  });

  const effectiveSlug = slugify(slug || title);
  const slugChanged = isEditing && Boolean(initialPage?.slug) && effectiveSlug !== initialPage.slug;
  const canSave =
    Boolean(title.trim()) &&
    Boolean(headline.trim()) &&
    Boolean(quizId) &&
    !heroImageError &&
    !slugError;

  const initialSnapshot = useMemo(
    () =>
      JSON.stringify({
        title: initialPage?.title || "",
        slug: initialPage?.slug || "",
        campaignSource: initialPage?.campaignSource || "facebook",
        quizId: initialPage?.quizId?._id || initialPage?.quizId || "",
        headline: initialPage?.headline || "",
        subheadline: initialPage?.subheadline || "",
        ctaLabel: initialPage?.ctaLabel || "Find My Match",
        heroImageUrl: initialPage?.heroImageUrl || "",
        offerText: initialPage?.offerText || "",
        trustText:
          initialPage?.trustText !== undefined
            ? initialPage.trustText
            : "Tailored For You • Instant Match • Secure Checkout",
        isActive: initialPage?.isActive !== undefined ? initialPage.isActive : true,
      }),
    [initialPage]
  );

  const isDirty =
    JSON.stringify({
      title,
      slug,
      campaignSource,
      quizId,
      headline,
      subheadline,
      ctaLabel,
      heroImageUrl,
      offerText,
      trustText,
      isActive,
    }) !== initialSnapshot;

  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  function handleTitleChange(val) {
    setTitle(val);
    if (!isEditing && !slugTouched) {
      setSlug(slugify(val));
    }
  }

  async function handleImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setHeroImageError("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/app/api/upload-image", {
        method: "POST",
        body: formData,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok || !data.url) {
        throw new Error(data.error || "Image upload failed.");
      }
      setHeroImageUrl(data.url);
    } catch (err) {
      setHeroImageError(err.message || "Image upload failed.");
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  }

  function handleSubmit() {
    if (!canSave) return false;

    const cleanSlug = slugify(slug || title);
    if (!cleanSlug || cleanSlug.length < 3 || !/^[a-z0-9-]+$/.test(cleanSlug)) {
      setSlugError("Slug must be at least 3 characters (a-z, 0-9, hyphen).");
      return false;
    }
    setSlugError("");

    if (!isValidHeroImageUrl(heroImageUrl)) {
      setHeroImageError(
        "Hero image URL must start with https:// and be a .jpg, .jpeg, .png, .webp, .gif, or cdn.shopify.com URL."
      );
      return false;
    }
    setHeroImageError("");

    if (
      slugChanged &&
      typeof window !== "undefined" &&
      !window.confirm(
        `Changing the slug from "${initialPage.slug}" to "${cleanSlug}" will break existing ad links. Continue?`
      )
    ) {
      return false;
    }

    return onSave({
      title: title.trim(),
      slug: cleanSlug,
      campaignSource,
      quizId,
      headline: headline.trim(),
      subheadline: subheadline.trim(),
      ctaLabel: ctaLabel.trim() || "Find My Match",
      heroImageUrl: heroImageUrl.trim(),
      offerText: offerText.trim(),
      trustText: trustText.trim(),
      isActive,
    });
  }

  useEffect(() => {
    onRegisterSave?.(() => handleSubmit());
  });

  return (
    <Card padding="400">
      <BlockStack gap="400">
        <Text variant="headingMd" as="h2" fontWeight="semibold">
          {isEditing ? `Edit Landing Page: ${initialPage.title}` : "Create Landing Page"}
        </Text>
        <s-stack direction="block" gap="large">

        <s-grid gridTemplateColumns={isMobile ? "1fr" : "1fr 1fr"} gap="base">
          <s-text-field
            label="Campaign Title"
            autocomplete="off"
            required
            value={title}
            placeholder="e.g. Instagram Audio Sale"
            onInput={(e) => handleTitleChange(e.currentTarget.value)}
            onChange={(e) => handleTitleChange(e.currentTarget.value)}
          />

          <s-select
            label="Campaign Source"
            value={campaignSource}
            onChange={(e) => setCampaignSource(e.currentTarget.value)}
          >
            <s-option value="facebook">Facebook Ads</s-option>
            <s-option value="instagram">Instagram Ads</s-option>
            <s-option value="google_ads">Google Ads</s-option>
            <s-option value="tiktok">TikTok Ads</s-option>
            <s-option value="email">Email Campaign</s-option>
            <s-option value="other">Other</s-option>
          </s-select>
        </s-grid>

        <s-grid gridTemplateColumns={isMobile ? "1fr" : "1fr 1fr"} gap="base">
          <s-text-field
            label="URL Slug"
            autocomplete="off"
            required
            value={slug}
            error={slugError || undefined}
            placeholder="e.g. instagram-audio-sale"
            onInput={(e) => {
              setSlugTouched(true);
              setSlug(e.currentTarget.value);
              if (slugError) setSlugError("");
            }}
            onChange={(e) => setSlug(slugify(e.currentTarget.value))}
          />

          <s-select
            label="Linked Quiz"
            required
            value={quizId}
            onChange={(e) => setQuizId(e.currentTarget.value)}
          >
            <s-option value="">Select an active quiz</s-option>
            {(quizzes || []).map((q) => (
              <s-option key={q._id} value={q._id}>
                {q.title}
              </s-option>
            ))}
          </s-select>
        </s-grid>

        {slugChanged ? (
          <s-banner tone="warning">
            Changing the slug will break old ad links pointing to /apps/shopmatch/lp/{initialPage.slug}.
          </s-banner>
        ) : null}
        <s-text-field
          label="Hero Headline"
          autocomplete="off"
          required
          value={headline}
          placeholder="e.g. Find Your Perfect Everyday Earphones in 30 Seconds"
          onInput={(e) => setHeadline(e.currentTarget.value)}
          onChange={(e) => setHeadline(e.currentTarget.value)}
        />

        <s-text-field
          label="Hero Subheadline"
          autocomplete="off"
          value={subheadline}
          placeholder="e.g. Answer 2 quick questions to see personalized matches & bundle savings."
          onInput={(e) => setSubheadline(e.currentTarget.value)}
          onChange={(e) => setSubheadline(e.currentTarget.value)}
        />

        <s-text-field
          label="CTA Button Label"
          autocomplete="off"
          value={ctaLabel}
          placeholder="Find My Match"
          onInput={(e) => setCtaLabel(e.currentTarget.value)}
          onChange={(e) => setCtaLabel(e.currentTarget.value)}
        />

        <s-stack direction="block" gap="small">
          <s-text tone="subdued">Hero Image (optional — saved to Shopify Files)</s-text>
          <s-stack direction="inline" gap="small" align="center">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              disabled={uploadingImage}
              onChange={handleImageUpload}
              hidden
            />
        <Box
          padding="300"
          borderWidth="025"
          borderColor="border"
          borderRadius="200"
          background="bg-surface-secondary"
        >
          <InlineStack gap="300" blockAlign="center" wrap>
            {heroImageUrl.trim() && isValidHeroImageUrl(heroImageUrl) ? (
              <Thumbnail
                source={heroImageUrl.trim()}
                size="medium"
                alt="Hero image"
              />
            ) : null}
            <Button
              size="slim"
              variant="secondary"
              loading={uploadingImage}
              disabled={uploadingImage}
              onClick={() => fileInputRef.current?.click()}
            >
              {uploadingImage ? "Uploading to Shopify Files..." : heroImageUrl ? "Change Image" : "Upload Image"}
            </Button>
            {heroImageUrl ? (
              <Button
                size="slim"
                tone="critical"
                variant="secondary"
                onClick={() => {
                  setHeroImageUrl("");
                  setHeroImageError("");
                }}
              >
                Remove
              </Button>
            ) : null}
          </InlineStack>
        </Box>
        {heroImageError ? <Text variant="bodySm" tone="critical">{heroImageError}</Text> : null}

        <s-text-field
          label="Offer / Promo Banner (optional)"
          autocomplete="off"
          value={offerText}
          placeholder="e.g. Limited Offer: Use code SAVE15 for 15% Off + Free Shipping"
          onInput={(e) => setOfferText(e.currentTarget.value)}
          onChange={(e) => setOfferText(e.currentTarget.value)}
        />

        <s-text-field
          label="Trust Elements Bar (optional)"
          autocomplete="off"
          value={trustText}
          placeholder="e.g. Tailored For You • Instant Match • Secure Checkout"
          onInput={(e) => setTrustText(e.currentTarget.value)}
          onChange={(e) => setTrustText(e.currentTarget.value)}
        />

        <s-checkbox
          label="Active (Publicly accessible for ad campaigns)"
          checked={isActive}
          onChange={(e) => setIsActive(e.currentTarget.checked)}
        />

        <InlineStack align="end" gap="200">
          <Button onClick={onCancel}>Cancel</Button>
          <Button
            variant="primary"
            loading={saving}
            disabled={saving || !canSave}
            onClick={handleSubmit}
          >
            {saving ? "Saving..." : "Save Landing Page"}
          </Button>
        </InlineStack>
        </s-stack>
        </s-stack>
        </s-stack>
      </BlockStack>
    </Card>
  );
}
