'use client';

import Link from 'next/link';
import { getCartLines } from '@/domain/cart';
import { useCart, useCartReady } from '@/store/cart';

export function Header() {
  const items = useCart((state) => state.items);
  const isReady = useCartReady();
  const count = isReady ? getCartLines(items).reduce((sum, line) => sum + line.quantity, 0) : 0;

  return (
    <header className="relative z-10 flex items-center justify-between gap-4 px-5 py-4 lg:px-10">
      <Link href="/" className="display py-2 text-xl">
        Menisco
      </Link>
      <Link
        href="/carrinho/"
        className="rounded-md bg-white px-4 py-2.5 font-semibold ring-2 ring-ink hover:bg-glass"
      >
        Carrinho{' '}
        <span className="tabular-nums" aria-hidden="true">
          ({count})
        </span>
        <span className="sr-only">
          , {count} {count === 1 ? 'item' : 'itens'}
        </span>
      </Link>
    </header>
  );
}
