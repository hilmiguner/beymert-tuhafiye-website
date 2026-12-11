export function routeFamilyCountError(count, label, expected) {
  if (expected === undefined) {
    return count === 0 ? `sitemap.xml does not contain a dynamic ${label} route` : null;
  }
  if (!/^(0|[1-9]\d*)$/.test(expected) || !Number.isSafeInteger(Number(expected))) {
    return `Invalid expected ${label} count: ${expected}; supply a non-negative integer`;
  }
  if (count !== Number(expected)) {
    return `Sitemap ${label} count mismatch: got ${count}, expected ${expected}`;
  }
  return null;
}
