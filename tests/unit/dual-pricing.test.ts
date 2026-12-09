import { describe, expect, it } from "vitest";
import { formatUnitContents, groupCatalogItems, groupHasOffer, unitContents } from "@/domain/catalog-groups";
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

describe("unitContents", () => {
  // A carton must read as the boxes or pallets inside it, never as its total
  // smallest pieces — the stored piece counts stay as they are for inventory
  // math; only the card label is derived.
  it("derives a Coffee Mix carton as 24 boxes from 288 pieces over a 12-piece box", () => {
    const carton = unit({ unit_id: "30000000-0000-4000-8000-000000000002", unit_name: "كرتونة", pieces_per_unit: 288, price_piastres: 162000 });
    expect(unitContents(carton, [carton, unit({})])).toEqual({ count: 24, innerUnitName: "علبه" });
    expect(formatUnitContents(carton, [carton, unit({})], String)).toBe("24 علبة");
  });
  it("derives a Nescafe Black carton as 48 boxes from 1200 pieces over a 25-piece box", () => {
    const carton = unit({ product_id: "20000000-0000-4000-8000-000000000009", sku: "EL-0009", name: "نسكافيه بلاك", unit_id: "30000000-0000-4000-8000-000000000009", unit_name: "كرتونة", pieces_per_unit: 1200, price_piastres: 480000 });
    const box = unit({ product_id: "20000000-0000-4000-8000-000000000009", sku: "EL-0009", name: "نسكافيه بلاك", unit_id: "30000000-0000-4000-8000-000000000010", pieces_per_unit: 25, price_piastres: 10000 });
    expect(unitContents(carton, [carton, box])).toEqual({ count: 48, innerUnitName: "علبه" });
    expect(formatUnitContents(carton, [carton, box], String)).toBe("48 علبة");
  });
  it("derives a tea carton as 12 pallets from 288 pieces over a 24-piece pallet", () => {
    const carton = unit({ product_id: "20000000-0000-4000-8000-000000000014", sku: "EL-0014", name: "شاي عروسة 40", unit_id: "30000000-0000-4000-8000-000000000014", unit_name: "كرتونة", pieces_per_unit: 288, price_piastres: 252000 });
    const pallet = unit({ product_id: "20000000-0000-4000-8000-000000000014", sku: "EL-0014", name: "شاي عروسة 40", unit_id: "30000000-0000-4000-8000-000000000015", unit_name: "بالت", pieces_per_unit: 24, price_piastres: 21000 });
    expect(unitContents(carton, [carton, pallet])).toEqual({ count: 12, innerUnitName: "بالت" });
    expect(formatUnitContents(carton, [carton, pallet], String)).toBe("12 بالتة");
  });
  it("keeps a single-unit carton as its piece count", () => {
    const carton = unit({ product_id: "20000000-0000-4000-8000-000000000002", sku: "EL-0021", name: "تويست كلاسيك", unit_name: "كرتونة", pieces_per_unit: 24, price_piastres: 28000 });
    expect(unitContents(carton, [carton])).toEqual({ count: 24, innerUnitName: null });
    expect(formatUnitContents(carton, [carton], String)).toBe("24 قطعة");
  });
  it("keeps the smaller unit itself as its piece count", () => {
    const box = unit({});
    expect(unitContents(box, [box, unit({ unit_id: "30000000-0000-4000-8000-000000000002", unit_name: "كرتونة", pieces_per_unit: 288, price_piastres: 162000 })])).toEqual({ count: 12, innerUnitName: null });
  });
  it("falls back to pieces when the carton does not divide evenly into the smaller unit", () => {
    const carton = unit({ unit_id: "30000000-0000-4000-8000-000000000002", unit_name: "كرتونة", pieces_per_unit: 100, price_piastres: 162000 });
    const box = unit({ unit_id: "30000000-0000-4000-8000-000000000003", pieces_per_unit: 30, price_piastres: 7000 });
    expect(unitContents(carton, [carton, box])).toEqual({ count: 100, innerUnitName: null });
    expect(formatUnitContents(carton, [carton, box], String)).toBe("100 قطعة");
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
