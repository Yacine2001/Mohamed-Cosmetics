import type { Product, Shade } from "../types";

export const hexToRgb = (hex: string): [number, number, number] => {
  const clean = hex.replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const value = Number.parseInt(full.slice(0, 6) || "000000", 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
};

export const colorDistance = (a: string, b: string) => {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  return Math.sqrt(1.1 * (r1 - r2) ** 2 + (g1 - g2) ** 2 + 0.9 * (b1 - b2) ** 2);
};

/** Shades this close to a selected swatch are treated as the same colour family. */
export const SHADE_TOLERANCE = 62;

export const closestShade = (product: Product, hex: string): Shade | null => {
  let best: Shade | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;
  product.shades.forEach((shade) => {
    const distance = colorDistance(shade.hex, hex);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = shade;
    }
  });
  return bestDistance <= SHADE_TOLERANCE ? best : null;
};

export type ShadeFacet = {
  hex: string;
  label: Shade["name"];
  count: number;
};

export const buildShadeFacets = (products: Product[]): ShadeFacet[] => {
  const facets: ShadeFacet[] = [];
  products.forEach((product) => {
    product.shades.forEach((shade) => {
      const exists = facets.find((facet) => colorDistance(facet.hex, shade.hex) < 14);
      if (!exists) facets.push({ hex: shade.hex, label: shade.name, count: 0 });
    });
  });
  facets.forEach((facet) => {
    facet.count = products.filter((product) =>
      product.shades.some((shade) => colorDistance(shade.hex, facet.hex) <= SHADE_TOLERANCE),
    ).length;
  });
  return facets.filter((facet) => facet.count > 0);
};
