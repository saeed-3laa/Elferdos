import { describe, expect, it } from "vitest";
import { groupCatalogItems, groupHasOffer } from "@/domain/catalog-groups";
import type { CatalogItem } from "@/server/repositories/catalog";

const unit = (overrides: Partial<CatalogItem>): CatalogItem => ({
  unit_id: "30000000-0000-4000-8000-000000000001",
  product_id: "20000000-0000-4000-8000-000000000001",
  name: "كوفي ميكس كبير",
  sku: "EL-0001",
  category_name: "مشروبات ساخنة",
  unit_name: "علبه",
  pieces_per_unit: 12,
  minimum_quantity: 1,
  price_piastres: 7000,
  base_price_piastres: 7000,
  available: true,
  image_path: null,
  image_width: null,
  image_height: null,
  price_label: "",
  description: "",
  ...overrides,
});

describe("groupCatalogItems", () => {
  it("groups a box unit and a carton unit into one card, cheapest first", () => {
    const groups = groupCatalogItems([
      unit({ unit_id: "30000000-0000-4000-8000-000000000002", unit_name: "كرتونة", pieces_per_unit: 288, price_piastres: 162000, base_price_piastres: 162000 }),
      unit({}),
    ]);
    expect(groups).toHaveLength(1);
    expect(groups[0]!.units.map((entry) => entry.unit_name)).toEqual(["علبه", "كرتونة"]);
    expect(groups[0]!.units.map((entry) => entry.price_piastres)).toEqual([7000, 162000]);
  });
  it("keeps single-unit products as one card with one unit", () => {
    const groups = groupCatalogItems([
      unit({ product_id: "20000000-0000-4000-8000-000000000002", sku: "EL-0021", name: "تويست كلاسيك", unit_name: "كرتونة", pieces_per_unit: 24, price_piastres: 28000 }),
    ]);
    expect(groups).toHaveLength(1);
    expect(groups[0]!.units).toHaveLength(1);
  });
  it("keeps catalogue order across products", () => {
    const groups = groupCatalogItems([
      unit({ product_id: "20000000-0000-4000-8000-000000000002", sku: "EL-0021", name: "تويست كلاسيك" }),
      unit({}),
      unit({ product_id: "20000000-0000-4000-8000-000000000003", sku: "EL-0014", name: "شاي عروسة 40", unit_name: "بالت", pieces_per_unit: 24, price_piastres: 21000 }),
    ]);
    expect(groups.map((group) => group.sku)).toEqual(["EL-0021", "EL-0001", "EL-0014"]);
  });
  it("marks a group available when any unit is available", () => {
    const groups = groupCatalogItems([
      unit({ available: false }),
      unit({ unit_id: "30000000-0000-4000-8000-000000000002", unit_name: "كرتونة", pieces_per_unit: 288, price_piastres: 162000, available: true }),
    ]);
    expect(groups[0]!.available).toBe(true);
  });
});

describe("groupHasOffer", () => {
  it("is true when any unit is on offer", () => {
    const [group] = groupCatalogItems([
      unit({}),
      unit({ unit_id: "30000000-0000-4000-8000-000000000002", unit_name: "كرتونة", pieces_per_unit: 288, price_piastres: 150000, base_price_piastres: 162000 }),
    ]);
    expect(groupHasOffer(group!)).toBe(true);
  });
  it("is false when no unit is on offer", () => {
    const [group] = groupCatalogItems([unit({})]);
    expect(groupHasOffer(group!)).toBe(false);
  });
});
