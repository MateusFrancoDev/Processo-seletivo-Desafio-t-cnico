import { useSyncExternalStore } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { getItemId, MAX_QUANTITY, type CartItem } from '@/domain/cart';

interface CartState {
  items: CartItem[];
  add: (item: CartItem) => void;
  setQuantity: (id: string, quantity: number) => void;
  remove: (id: string) => void;
  clear: () => void;
}

/** Salvo no navegador. Guarda só produtos e quantidades, nunca dados da pessoa ou do cartão. */
export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      add: (item) =>
        set(({ items }) => {
          const id = getItemId(item);
          const existing = items.find((current) => getItemId(current) === id);
          if (!existing) return { items: [...items, item] };
          const quantity = Math.min(existing.quantity + item.quantity, MAX_QUANTITY);
          return {
            items: items.map((current) => (current === existing ? { ...item, quantity } : current)),
          };
        }),
      setQuantity: (id, quantity) =>
        set(({ items }) => ({
          items: items.map((item) =>
            getItemId(item) === id
              ? { ...item, quantity: Math.max(1, Math.min(quantity, MAX_QUANTITY)) }
              : item,
          ),
        })),
      remove: (id) =>
        set(({ items }) => ({ items: items.filter((item) => getItemId(item) !== id) })),
      clear: () => set({ items: [] }),
    }),
    { name: 'menisco-carrinho', partialize: ({ items }) => ({ items }) },
  ),
);

const subscribeToNothing = () => () => {};

/**
 * O HTML é gerado no build, sem acesso ao carrinho salvo. Isto é false até o React assumir
 * a página e true depois, o que evita diferença entre o HTML e a tela.
 */
export function useCartReady(): boolean {
  return useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
}
