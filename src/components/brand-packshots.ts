// Authentic packshots. Provenance and source pages: docs/product-photo-sources.md.
// Marketing presentation only; never used to infer a catalog SKU or its price.
export const brandPackshots = {
  "coca-cola": {name: "كوكاكولا", width: 600, height: 600},
  pepsi: {name: "بيبسي", width: 231, height: 600},
  oxi: {name: "مسحوق أوكسي", width: 600, height: 600},
  "juhayna-milk": {name: "لبن جهينة", width: 136, height: 300},
  "bekhero-milk": {name: "لبن بخيره", width: 271, height: 300},
  "juhayna-juice": {name: "عصير جهينة", width: 179, height: 300},
  "ahmed-el-sheikh": {name: "بن أحمد الشيخ", width: 438, height: 600},
  "alfanar-sugar": {name: "سكر الفنار", width: 600, height: 503},
  // Only a cutout exists for the Lipton tea box; the tile uses it.
  "lipton-tea-box": {name: "شاي ليبتون", width: 1131, height: 846, cutout: true},
} as const;

export type BrandPackshotId = keyof typeof brandPackshots;
export function brandPackshotSrc(id: BrandPackshotId, cutout = false) {
  const entry = brandPackshots[id];
  return `/images/brands/${id}${cutout || ("cutout" in entry && entry.cutout) ? "-cutout" : ""}.webp`;
}
