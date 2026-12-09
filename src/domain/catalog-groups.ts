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

// A carton is stocked as its total smallest pieces (288 sachets in a Coffee
// Mix carton), which is right for inventory math but wrong on a card: a
// carton must read as the boxes or pallets inside it, never as hundreds of
// pieces. When the product also sells by a smaller unit, the carton count is
// derived from it — carton pieces / smaller-unit pieces, labelled with the
// smaller unit's name ("24 علبة", "12 بالتة"). A unit with no smaller
// sibling keeps its piece count ("24 قطعة" for a carton of 24 cans).
export function unitContents(unit: CatalogItem, units: CatalogItem[]): { count: number; innerUnitName: string | null } {
  // The largest smaller unit is the immediate inner pack: the box inside the
  // carton, the pallet inside the tea carton — not the smallest piece.
  const smaller = units
    .filter((other) => other.unit_id !== unit.unit_id && other.pieces_per_unit < unit.pieces_per_unit)
    .sort((a, b) => b.pieces_per_unit - a.pieces_per_unit)[0];
  if (smaller && unit.pieces_per_unit % smaller.pieces_per_unit === 0) {
    return { count: unit.pieces_per_unit / smaller.pieces_per_unit, innerUnitName: smaller.unit_name };
  }
  return { count: unit.pieces_per_unit, innerUnitName: null };
}

// Stored unit names use the Egyptian ه spelling while the storefront writes
// them with ة. This map is the one place that spelling is normalized, so
// cards, the cart drawer and checkout all show the same display name.
const unitDisplayNames: Record<string, string> = { "علبه": "علبة", "بالت": "بالتة" };

export function displayUnitName(name: string): string {
  return unitDisplayNames[name] ?? name;
}

export function formatUnitContents(unit: CatalogItem, units: CatalogItem[], format: (value: number) => string): string {
  const contents = unitContents(unit, units);
  if (!contents.innerUnitName) return `${format(contents.count)} قطعة`;
  return `${format(contents.count)} ${displayUnitName(contents.innerUnitName)}`;
}
