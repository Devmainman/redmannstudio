/** Pick the smallest srcSet candidate at least `target` px wide (falls back to src). */
export function pickSrc(image, target = 960) {
  if (!image) return null;
  if (!image.srcSet) return image.src;
  const candidates = image.srcSet
    .split(/,\s+/) // candidates are separated by comma + whitespace (URLs may contain commas)
    .map((s) => s.trim().split(/\s+/))
    .map(([url, w]) => ({ url, w: parseInt(w, 10) || 0 }))
    .sort((a, b) => a.w - b.w);
  return (candidates.find((c) => c.w >= target) || candidates[candidates.length - 1])?.url || image.src;
}
