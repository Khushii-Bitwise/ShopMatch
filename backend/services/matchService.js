const Product = require("../models/Product");
const Quiz = require("../models/Quiz");
const bundleService = require("./bundleService");

function normalizeList(items) {
  if (!Array.isArray(items)) return [];
  return items
    .map((item) => String(item || "").trim().toLowerCase())
    .filter(Boolean);
}

/**
 * Resolves question-level tag groups, direct tags, budget bounds,
 * compatibility targets, and occasions from a saved Quiz + answers or direct filters.
 */
async function resolveCriteria(shopDomain, payload = {}) {
  const directTags = normalizeList(payload.tags);
  const tagGroups = [];
  let minPrice = payload.minPrice !== undefined && payload.minPrice !== null && payload.minPrice !== ""
    ? Number(payload.minPrice)
    : null;
  let maxPrice = payload.maxPrice !== undefined && payload.maxPrice !== null && payload.maxPrice !== ""
    ? Number(payload.maxPrice)
    : null;
  const compatibilitySet = new Set(
    normalizeList(
      Array.isArray(payload.compatibleWith)
        ? payload.compatibleWith
        : payload.compatibleWith
          ? [payload.compatibleWith]
          : []
    )
  );
  const occasionSet = new Set(
    normalizeList(
      Array.isArray(payload.occasions)
        ? payload.occasions
        : payload.occasion
          ? [payload.occasion]
          : []
    )
  );
  let quizType = "product_finder";

  if (payload.quizId) {
    const quiz = await Quiz.findOne({ _id: payload.quizId, shopDomain }).lean();
    if (quiz) {
      quizType = quiz.type || "product_finder";
      const answers = payload.answers || {};

      for (const question of quiz.questions || []) {
        const rawAnswer = answers[question.id];
        if (rawAnswer === undefined || rawAnswer === null) continue;

        const selectedValues = Array.isArray(rawAnswer) ? rawAnswer : [rawAnswer];
        const selectedSet = new Set(selectedValues.map((v) => String(v).trim()));
        const questionTags = new Set();

        for (const opt of question.options || []) {
          const isSelected =
            selectedSet.has(opt.id) ||
            selectedSet.has(opt.value) ||
            selectedSet.has(opt.label);

          if (!isSelected) continue;

          for (const tag of normalizeList(opt.tags)) {
            questionTags.add(tag);
          }

          if (question.type === "budget_range") {
            if (opt.minPrice !== null && opt.minPrice !== undefined) {
              minPrice = minPrice === null ? opt.minPrice : Math.max(minPrice, opt.minPrice);
            }
            if (opt.maxPrice !== null && opt.maxPrice !== undefined) {
              maxPrice = maxPrice === null ? opt.maxPrice : Math.min(maxPrice, opt.maxPrice);
            }
          }

          if (question.type === "compatibility_input") {
            compatibilitySet.add(String(opt.value || opt.label).trim().toLowerCase());
          }

          if (question.type === "occasion_select") {
            occasionSet.add(String(opt.value || opt.label).trim().toLowerCase());
          }
        }

        if (questionTags.size > 0) {
          tagGroups.push(Array.from(questionTags));
        }

        // Support free-text compatibility input if answer isn't an option
        if (question.type === "compatibility_input" && typeof rawAnswer === "string" && rawAnswer.trim()) {
          const matchedOpt = (question.options || []).some(
            (o) => o.id === rawAnswer || o.value === rawAnswer || o.label === rawAnswer
          );
          if (!matchedOpt) {
            compatibilitySet.add(rawAnswer.trim().toLowerCase());
          }
        }
      }
    }
  }

  return {
    quizType,
    tagGroups,
    tags: directTags,
    minPrice: Number.isFinite(minPrice) ? minPrice : null,
    maxPrice: Number.isFinite(maxPrice) ? maxPrice : null,
    compatibleWith: Array.from(compatibilitySet),
    occasions: Array.from(occasionSet),
  };
}

function scoreProduct(product, criteria) {
  const productTags = new Set([
    ...normalizeList(product.tags),
    ...(product.productType ? [product.productType.trim().toLowerCase()] : []),
  ]);
  const productCompat = new Set(normalizeList(product.compatibleWith));
  const productOccasions = new Set(normalizeList(product.occasions));

  const reasons = [];
  const matchedTagList = new Set();
  let totalPoints = 0;
  let earnedPoints = 0;

  // 1a. Question-level OR tag matching (10 pts per answered question with tags)
  if (criteria.tagGroups.length > 0) {
    for (const group of criteria.tagGroups) {
      totalPoints += 10;
      const hits = group.filter((t) => productTags.has(t));
      if (hits.length > 0) {
        earnedPoints += 10;
        hits.forEach((t) => matchedTagList.add(t));
      }
    }
  }

  // 1b. Direct tag array matching (when called directly without quizId)
  if (criteria.tags.length > 0) {
    totalPoints += criteria.tags.length * 10;
    const hits = criteria.tags.filter((t) => productTags.has(t));
    earnedPoints += hits.length * 10;
    hits.forEach((t) => matchedTagList.add(t));
  }

  if (matchedTagList.size > 0) {
    reasons.push(`Matches: ${Array.from(matchedTagList).join(", ")}`);
  }

  // 2. Compatibility check (#8 Product Compatibility Checker)
  let isCompatible = true;
  if (criteria.compatibleWith.length > 0) {
    totalPoints += 20;
    const matchedCompat = criteria.compatibleWith.filter((c) => productCompat.has(c));
    isCompatible = matchedCompat.length > 0;
    if (isCompatible) {
      earnedPoints += 20;
      reasons.push(`Compatible with: ${matchedCompat.join(", ")}`);
    }
  }

  // 3. Occasion check (#7 Smart Gift Finder)
  if (criteria.occasions.length > 0) {
    totalPoints += 15;
    const matchedOcc = criteria.occasions.filter((o) => productOccasions.has(o));
    if (matchedOcc.length > 0) {
      earnedPoints += 15;
      reasons.push(`Great for: ${matchedOcc.join(", ")}`);
    }
  }

  // 4. Budget confirmation (#5 Budget-Based Shopping)
  if (criteria.minPrice !== null || criteria.maxPrice !== null) {
    reasons.push("Within your budget");
  }

  const matchScore =
    totalPoints > 0
      ? Math.round((earnedPoints / totalPoints) * 100)
      : 100;

  return {
    product,
    matchScore,
    isCompatible,
    matchedReasons: reasons,
  };
}

async function findMatches(shopDomain, payload = {}) {
  const criteria = await resolveCriteria(shopDomain, payload);
  const limit = Math.min(50, Math.max(1, Number(payload.limit) || 10));

  const filter = { shopDomain, status: "active" };
  if (criteria.minPrice !== null || criteria.maxPrice !== null) {
    filter.price = {};
    if (criteria.minPrice !== null) filter.price.$gte = criteria.minPrice;
    if (criteria.maxPrice !== null) filter.price.$lte = criteria.maxPrice;
  }

  const candidates = await Product.find(filter).lean();

  let scored = candidates.map((product) => scoreProduct(product, criteria));

  // If compatibility quiz or strict compatibility requested, prioritize/filter compatible items
  if (criteria.compatibleWith.length > 0 && criteria.quizType === "compatibility") {
    scored = scored.filter((item) => item.isCompatible);
  }

  // Exclude 0% matches whenever specific matching criteria were requested
  if (
    criteria.tagGroups.length > 0 ||
    criteria.tags.length > 0 ||
    criteria.compatibleWith.length > 0 ||
    criteria.occasions.length > 0
  ) {
    scored = scored.filter((item) => item.matchScore > 0);
  }

  scored.sort((a, b) => {
    if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore;
    return (a.product.price || 0) - (b.product.price || 0);
  });

  const activeBundles = await bundleService.listBundles(shopDomain, { activeOnly: true });
  const hasSpecificCriteria =
    criteria.tagGroups.length > 0 ||
    criteria.tags.length > 0 ||
    criteria.compatibleWith.length > 0 ||
    criteria.occasions.length > 0;

  let scoredBundles = activeBundles
    .filter((b) => (b.products || []).length >= 2)
    .filter((b) => {
      if (criteria.minPrice !== null && b.bundlePrice < criteria.minPrice) return false;
      if (criteria.maxPrice !== null && b.bundlePrice > criteria.maxPrice) return false;
      return true;
    })
    .map((b) => {
      const combinedProduct = {
        tags: [
          ...(b.tags || []),
          ...(b.products || []).flatMap((p) => [
            ...(p.tags || []),
            ...(p.productType ? [p.productType] : []),
          ]),
        ],
        compatibleWith: [
          ...(b.compatibleWith || []),
          ...(b.products || []).flatMap((p) => p.compatibleWith || []),
        ],
        occasions: [
          ...(b.occasions || []),
          ...(b.products || []).flatMap((p) => p.occasions || []),
        ],
      };
      const result = scoreProduct(combinedProduct, criteria);
      return {
        bundle: b,
        matchScore: result.matchScore,
        isCompatible: result.isCompatible,
        matchedReasons: result.matchedReasons,
      };
    });

  if (criteria.compatibleWith.length > 0 && criteria.quizType === "compatibility") {
    scoredBundles = scoredBundles.filter((item) => item.isCompatible);
  }
  if (hasSpecificCriteria) {
    scoredBundles = scoredBundles.filter((item) => item.matchScore > 0);
  }

  scoredBundles.sort((a, b) => {
    if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore;
    return (a.bundle.bundlePrice || 0) - (b.bundle.bundlePrice || 0);
  });

  return {
    criteria,
    totalCandidates: candidates.length,
    matches: scored.slice(0, limit).map((item) => ({
      ...item.product,
      matchScore: item.matchScore,
      isCompatible: item.isCompatible,
      matchedReasons: item.matchedReasons,
    })),
    bundles: scoredBundles.slice(0, 4).map((item) => ({
      ...item.bundle,
      matchScore: item.matchScore,
      isCompatible: item.isCompatible,
      matchedReasons: item.matchedReasons,
    })),
  };
}

module.exports = {
  findMatches,
};
