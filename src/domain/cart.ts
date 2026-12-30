import { getProduct, type Product, type ProductPackage } from './catalog';

/** O carrinho guarda só a referência. Nome e preço vêm sempre do catálogo. */
export interface CartItem {
  slug: string;
  liters: number;
  quantity: number;
}

export interface CartLine {
  id: string;
  product: Product;
  pack: ProductPackage;
  quantity: number;
  totalInCents: number;
}

export const MAX_QUANTITY = 20;

export function getItemId(item: Pick<CartItem, 'slug' | 'liters'>): string {
  return `${item.slug}-${item.liters}`;
}

/** Junta itens e catálogo. Ignora o que saiu do catálogo ou veio corrompido do navegador. */
export function getCartLines(items: CartItem[]): CartLine[] {
  return items.flatMap((item) => {
    const product = getProduct(item.slug);
    const pack = product?.packages.find(({ liters }) => liters === item.liters);
    const isValid = Number.isInteger(item.quantity) && item.quantity > 0;
    if (!product || !pack || !isValid) return [];

    const quantity = Math.min(item.quantity, MAX_QUANTITY);
    return [
      {
        id: getItemId(item),
        product,
        pack,
        quantity,
        totalInCents: pack.priceInCents * quantity,
      },
    ];
  });
}

export function getCartTotal(lines: CartLine[]): number {
  return lines.reduce((total, line) => total + line.totalInCents, 0);
}

/** Ácido e alcalino não podem ser misturados nem guardados lado a lado. */
export function hasIncompatibleProducts(lines: CartLine[]): boolean {
  const has = (reaction: Product['reaction']) =>
    lines.some(({ product }) => product.reaction === reaction);
  return has('acid') && has('alkaline');
}
