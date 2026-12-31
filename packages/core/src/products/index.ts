import type { ProductConfig } from "../types";
import { deBhv } from "./de-bhv";
import { frRcPro } from "./fr-rcpro";
import { nlAvb } from "./nl-avb";

export const products: ProductConfig[] = [nlAvb, deBhv, frRcPro];

export function getProduct(id: string): ProductConfig {
  const product = products.find((p) => p.id === id);
  if (!product) throw new Error(`Unknown product: ${id}`);
  return product;
}

export { deBhv, frRcPro, nlAvb };
