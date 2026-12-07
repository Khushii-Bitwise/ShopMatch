export function parseCommaList(value) {
  if (!value || typeof value !== "string") return [];
  const seen = new Set();
  const result = [];
  for (const raw of value.split(",")) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(trimmed);
    }
  }
  return result;
}

export function validateMetadataList(items, fieldLabel) {
  if (items.length > 25) {
    return `${fieldLabel} can have at most 25 items.`;
  }
  const validPattern = /^[a-zA-Z0-9\s\-_./+]+$/;
  for (const item of items) {
    if (item.length > 50) {
      return `"${item.slice(0, 20)}..." is too long (max 50 characters per item).`;
    }
    if (!validPattern.test(item)) {
      return `"${item}" contains invalid characters. Use letters, numbers, spaces, or - _ . / +`;
    }
  }
  return "";
}

export function formatCommaList(list) {
  if (!Array.isArray(list)) return "";
  return list.join(", ");
}

export function createId(prefix = "id") {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}
