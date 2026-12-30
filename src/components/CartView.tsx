'use client';

import type { CSSProperties } from 'react';
import { getCartLines, getCartTotal, hasIncompatibleProducts } from '@/domain/cart';
import { formatMoney } from '@/domain/format';
import { useCart, useCartReady } from '@/store/cart';
import { IncompatibleWarning } from './IncompatibleWarning';
import { ButtonLink } from './ui/Button';
import { QuantityStepper } from './ui/QuantityStepper';

export function CartView() {
  const isReady = useCartReady();
  const { items, setQuantity, remove } = useCart();
  const lines = getCartLines(items);

  if (!isReady) return <p role="status">Carregando seu carrinho…</p>;
  if (lines.length === 0) {
    return (
      <div className="grid justify-items-start gap-6">
        <p className="text-lg">Seu carrinho está vazio. Escolha um produto pelo pH.</p>
        <ButtonLink href="/">Ver produtos</ButtonLink>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_22rem] lg:gap-14">
      <ul className="grid content-start">
        {lines.map(({ id, product, pack, quantity, totalInCents }) => (
          <li
            key={id}
            style={{ '--tone': product.tone } as CSSProperties}
            className="grid grid-cols-[3.5rem_1fr] gap-4 border-b border-line/40 py-5 first:pt-0"
          >
            <span className="grid size-14 place-items-center rounded-b-xl bg-(--tone) text-[0.9375rem] font-bold text-white">
              pH {product.ph}
            </span>
            <div className="grid gap-3">
              <div className="flex flex-wrap justify-between gap-x-6">
                <h2 className="text-lg font-bold">{product.name}</h2>
                <p className="text-lg font-semibold tabular-nums">{formatMoney(totalInCents)}</p>
                <p className="basis-full text-ink-soft">Embalagem de {pack.liters} litros</p>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <QuantityStepper
                  label={`${product.name}, ${pack.liters} litros`}
                  value={quantity}
                  onChange={(value) => setQuantity(id, value)}
                />
                <button
                  type="button"
                  onClick={() => remove(id)}
                  aria-label={`Remover ${product.name}, ${pack.liters} litros`}
                  className="min-h-11 font-semibold underline underline-offset-4"
                >
                  Remover
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className="grid content-start gap-5">
        {hasIncompatibleProducts(lines) && <IncompatibleWarning />}
        <p className="flex items-baseline justify-between gap-4">
          <span>Total, com frete</span>
          <span className="display text-3xl tabular-nums">{formatMoney(getCartTotal(lines))}</span>
        </p>
        <ButtonLink href="/checkout/">Finalizar compra</ButtonLink>
        <ButtonLink href="/" variant="outline">
          Continuar comprando
        </ButtonLink>
      </div>
    </div>
  );
}
