import type { CatalogItem } from "@/server/repositories/catalog";

// One card per product, even when the catalogue returns one row per selling
// unit (browse_catalog returns a row per product_units row). Hot drinks sell
// by the box and by the carton, so those products arrive as two rows; every
// other product arrives as one. Prices always come from the unit rows —
// nothing is invented here.
export type CatalogGroup = {
  product_id: string;
  name: string;
  sku: string;
  category_name: string;
  image_path: string | null;
  image_width: number | null;
  image_height: number | null;
  description: string;
  available: boolean;
  units: CatalogItem[];
};

export function groupCatalogItems(items: CatalogItem[]): CatalogGroup[] {
  const groups: CatalogGroup[] = [];
  const byId = new Map<string, CatalogGroup>();
  for (const item of items) {
    let group = byId.get(item.product_id);
    if (!group) {
      group = {
        product_id: item.product_id, name: item.name, sku: item.sku,
        category_name: item.category_name, image_path: item.image_path,
        image_width: item.image_width, image_height: item.image_height,
        description: item.description, available: item.available, units: [],
      };
      byId.set(item.product_id, group);
      groups.push(group);
    }
    group.units.push(item);
    group.available = group.available || item.available;
  }
  for (const group of groups) {
    // Cheaper unit first: the box before its carton, the pallet before its
    // carton. The smaller pack is always the cheaper one at wholesale.
    group.units.sort((a, b) => a.price_piastres - b.price_piastres || a.pieces_per_unit - b.pieces_per_unit);
  }
  return groups;
}

export function groupHasOffer(group: CatalogGroup): boolean {
  return group.units.some((unit) => unit.price_piastres < unit.base_price_piastres);
}
