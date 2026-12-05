const Product = require("../models/Product");
const Quiz = require("../models/Quiz");

function normalizeList(items) {
  if (!Array.isArray(items)) return [];
  return items
    .map((item) => String(item || "").trim().toLowerCase())
    .filter(Boolean);
}

/**
 * Resolves tags, budget bounds, compatibility targets, and occasions
 * from either a saved Quiz + answers or direct filter parameters.
 */
async function resolveCriteria(shopDomain, payload = {}) {
  const tagSet = new Set(normalizeList(payload.tags));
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

        for (const opt of question.options || []) {
          const isSelected =
            selectedSet.has(opt.id) ||
            selectedSet.has(opt.value) ||
            selectedSet.has(opt.label);

          if (!isSelected) continue;

          for (const tag of normalizeList(opt.tags)) {
            tagSet.add(tag);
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
    tags: Array.from(tagSet),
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
  let totalPoints = 0;
  let earnedPoints = 0;

  // 1. Tag matching (#3 Product Match Score)
  if (criteria.tags.length > 0) {
    totalPoints += criteria.tags.length * 10;
    const matchedTags = criteria.tags.filter((t) => productTags.has(t));
    earnedPoints += matchedTags.length * 10;
    if (matchedTags.length > 0) {
      reasons.push(`Matches: ${matchedTags.join(", ")}`);
    }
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

  // Exclude 0% matches whenever specific matching criteria (tags/compatibility/occasion) were requested
  if (criteria.tags.length > 0 || criteria.compatibleWith.length > 0 || criteria.occasions.length > 0) {
    scored = scored.filter((item) => item.matchScore > 0);
  }

  scored.sort((a, b) => {
    if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore;
    return (a.product.price || 0) - (b.product.price || 0);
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
  };
}

module.exports = {
  findMatches,
};
