import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { displayUnitName } from "@/domain/catalog-groups";

const srcDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../src");

function srcFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...srcFiles(full));
    else out.push(full);
  }
  return out;
}

describe("displayUnitName", () => {
  it("writes stored unit names with ة", () => {
    expect(displayUnitName("علبه")).toBe("علبة");
    expect(displayUnitName("بالت")).toBe("بالتة");
    expect(displayUnitName("كرتونة")).toBe("كرتونة");
  });
});

describe("card text", () => {
  it("has no stray علبه spelling in src outside the display-name map", () => {
    // The map in catalog-groups.ts is the fix itself: it translates the
    // stored ه spelling to the displayed ة spelling. Everywhere else the
    // misspelling must be gone.
    const stray: string[] = [];
    for (const file of srcFiles(srcDir)) {
      const occurrences = readFileSync(file, "utf8").split("علبه").length - 1;
      if (occurrences === 0) continue;
      if (file.endsWith("src/domain/catalog-groups.ts")) {
        expect(occurrences).toBe(1);
      } else {
        stray.push(`${path.relative(srcDir, file)} (${occurrences})`);
      }
    }
    expect(stray).toEqual([]);
  });

  it("states the no-combining-discounts rule only in the cart, never on cards", () => {
    // The old per-card disclaimer is gone; the rule lives in one line in
    // the cart drawer.
    const hits: string[] = [];
    for (const file of srcFiles(srcDir)) {
      const text = readFileSync(file, "utf8");
      if (text.includes("السعر الخاص يُراجع في السلة")) hits.push(path.relative(srcDir, file));
    }
    expect(hits).toEqual([]);
    const ruleFiles = srcFiles(srcDir).filter((file) => readFileSync(file, "utf8").includes("الخصومات لا تُجمع"));
    expect(ruleFiles.map((file) => path.relative(srcDir, file))).toEqual(["components/cart-drawer.tsx"]);
  });
});
