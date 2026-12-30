import type { CSSProperties } from 'react';
import { getCartTotal, type CartLine } from '@/domain/cart';
import { formatMoney } from '@/domain/format';

export function OrderSummary({ lines }: { lines: CartLine[] }) {
  return (
    <section aria-labelledby="summary-title" className="self-start rounded-md bg-glass p-5">
      <h2 id="summary-title" className="mb-4 text-lg font-bold">
        Seu pedido
      </h2>
      <ul className="grid gap-3">
        {lines.map(({ id, product, pack, quantity, totalInCents }) => (
          <li key={id} className="grid grid-cols-[1rem_1fr_auto] gap-3">
            <span
              aria-hidden="true"
              style={{ '--tone': product.tone } as CSSProperties}
              className="mt-1 h-5 rounded-b-md bg-(--tone)"
            />
            <span>
              {quantity} × {product.name}, {pack.liters} litros
            </span>
            <span className="tabular-nums">{formatMoney(totalInCents)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-5 flex items-baseline justify-between gap-4 border-t border-line/50 pt-4">
        <span>Total, com frete</span>
        <span className="display text-2xl tabular-nums">{formatMoney(getCartTotal(lines))}</span>
      </p>
    </section>
  );
}
