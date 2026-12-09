"use client";
import { useState } from "react";
import { formatEgp } from "@/domain/money";
import { formatUnitContents } from "@/domain/catalog-groups";
import type { CatalogItem } from "@/server/repositories/catalog";
import Image from "next/image";
import { productImageUrl } from "@/domain/product-images";
import {AddToCart} from "@/components/add-to-cart";
import {Icon} from "@/components/icon";

// One card per product. When a product has two selling units (hot drinks:
// a box and a carton) the card shows both prices from the unit rows and the
// shop owner picks the unit; the choice drives the price, the quantity and
// the unit added to the cart. A single-unit product renders exactly as
// before, with no picker.
export function ProductCard({ item, units }: { item: CatalogItem; units?: CatalogItem[] }) {
  const allUnits = units && units.length > 0 ? units : [item];
  // Default to the unit on offer when one is, otherwise the cheapest unit
  // (the picker lists units cheapest first).
  const defaultUnit = allUnits.find((unit) => unit.price_piastres < unit.base_price_piastres) ?? allUnits[0]!;
  const [selectedUnitId, setSelectedUnitId] = useState(defaultUnit.unit_id);
  const selected = allUnits.find((unit) => unit.unit_id === selectedUnitId) ?? allUnits[0]!;
  const number = new Intl.NumberFormat("ar-EG");
  const imageUrl = productImageUrl(item.image_path);
  const onOffer = selected.price_piastres < selected.base_price_piastres;
  // The card stays an offer card while any unit is on offer, even when the
  // shop owner is looking at the unit that is not discounted.
  const anyOffer = allUnits.some((unit) => unit.price_piastres < unit.base_price_piastres);
  return <article className={`product-card ${anyOffer ? "product-on-offer" : ""} ${selected.available ? "" : "product-unavailable"}`}>
    <div className="product-visual">{imageUrl && item.image_width && item.image_height ? <Image className="catalog-product-image" src={imageUrl} alt={item.name} width={item.image_width} height={item.image_height} unoptimized />:<div className="product-placeholder"><Icon name="box"/><span>{selected.unit_name}</span></div>}{onOffer && <span className="offer-badge"><Icon name="tag"/>عرض</span>}<span className="unit-badge">{selected.unit_name}</span></div>
    <div className="product-content">
    <div className="product-summary">
    <div className="product-meta"><span>{item.category_name}</span>
      <span className={selected.available ? "available" : "muted"}>{selected.available ? "متوفر" : "غير متوفر"}</span>
    </div>
    <h3>{item.name}</h3>
    <p className="sku">كود المنتج: <bdi>{item.sku}</bdi></p>
    <p className="unit-description">{selected.unit_name} · {formatUnitContents(selected, allUnits, (value) => number.format(value))}<span>أقل كمية: {number.format(selected.minimum_quantity)} {selected.unit_name}</span></p>
    {allUnits.length > 1 && <fieldset className="unit-options"><legend>اختار وحدة البيع</legend>{allUnits.map((unit) => <label key={unit.unit_id} className={`unit-option ${unit.unit_id === selected.unit_id ? "is-selected" : ""}`}><input type="radio" name={`unit-${item.product_id}`} value={unit.unit_id} checked={unit.unit_id === selected.unit_id} onChange={() => setSelectedUnitId(unit.unit_id)} /><span>سعر الـ{unit.unit_name}</span><small>{formatUnitContents(unit, allUnits, (value) => number.format(value))}</small><span className="unit-option-price">{formatEgp(unit.price_piastres)}</span></label>)}</fieldset>}
    <div className="product-price"><strong className="price">{formatEgp(selected.price_piastres)}</strong><span>للـ{selected.unit_name}</span></div>
    {onOffer && <p className="previous-price"><del>{formatEgp(selected.base_price_piastres)}</del> · {selected.price_label}</p>}
    {onOffer && <p className="offer-saving">وفّر {formatEgp(selected.base_price_piastres - selected.price_piastres)} في كل {selected.unit_name}</p>}
    <small>السعر للـ{selected.unit_name}. السعر الخاص يُراجع في السلة؛ الخصومات لا تُجمع.</small>
    {item.description && <details><summary>وصف المنتج</summary><p>{item.description}</p></details>}
    </div>
    <AddToCart id={selected.unit_id} name={item.name} unit={selected.unit_name} minimum={selected.minimum_quantity} available={selected.available} price={selected.price_piastres}/>
    </div>
  </article>;
}
