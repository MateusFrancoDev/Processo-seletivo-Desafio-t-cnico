'use client';

import Link from 'next/link';
import { useState } from 'react';
import { getYieldInLiters, type Product } from '@/domain/catalog';
import { formatMoney } from '@/domain/format';
import { useCart } from '@/store/cart';
import { Beaker } from './Beaker';
import { Button } from './ui/Button';
import { QuantityStepper } from './ui/QuantityStepper';

export function ProductConfigurator({ product }: { product: Product }) {
  const { dilution, packages } = product;
  const add = useCart((state) => state.add);
  const [waterParts, setWaterParts] = useState(dilution.recommended);
  const [pack, setPack] = useState(packages[0]);
  const [quantity, setQuantity] = useState(1);
  const [wasAdded, setWasAdded] = useState(false);

  const readyLiters = getYieldInLiters(pack.liters, waterParts);

  function handleAdd() {
    add({ slug: product.slug, liters: pack.liters, quantity });
    setWasAdded(true);
  }

  return (
    <div className="grid gap-8 md:grid-cols-2 lg:gap-14">
      <div className="h-72 md:h-auto">
        <Beaker waterParts={waterParts} tone={product.tone} />
      </div>

      <div className="grid content-start gap-7">
        <div>
          <label htmlFor="dilution" className="font-semibold">
            Diluição
          </label>
          <p className="display mt-2 text-4xl tabular-nums lg:text-5xl">
            1 para {waterParts}
          </p>
          <input
            id="dilution"
            type="range"
            min={dilution.min}
            max={dilution.max}
            step={dilution.step}
            value={waterParts}
            onChange={(event) => setWaterParts(Number(event.target.value))}
            aria-valuetext={`1 parte de produto para ${waterParts} de água`}
            className="mt-3 h-11 w-full cursor-pointer accent-(--tone)"
          />
          <p className="text-ink-soft">
            1 parte de produto para {waterParts} de água. O recomendado para uso geral é 1 para{' '}
            {dilution.recommended}.
          </p>
        </div>

        <fieldset>
          <legend className="mb-2 font-semibold">Embalagem</legend>
          <div className="grid grid-cols-3 gap-2">
            {packages.map((option) => (
              <label
                key={option.liters}
                className="grid content-center rounded-md border border-line px-2 py-3 text-center has-checked:border-ink has-checked:bg-glass has-checked:ring-1 has-checked:ring-ink has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink"
              >
                <input
                  type="radio"
                  name="package"
                  className="sr-only"
                  checked={option === pack}
                  onChange={() => {
                    setPack(option);
                    setWasAdded(false);
                  }}
                />
                <span className="font-semibold">{option.liters} litros</span>
                <span className="text-[0.9375rem] tabular-nums">
                  {formatMoney(option.priceInCents)}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <p className="rounded-md bg-glass p-4 text-lg" aria-live="polite">
          Rende <strong className="tabular-nums">{readyLiters.toLocaleString('pt-BR')} litros</strong>{' '}
          prontos para usar, a{' '}
          <strong className="tabular-nums">{formatMoney(pack.priceInCents / readyLiters)}</strong> o
          litro.
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <QuantityStepper label={product.name} value={quantity} onChange={setQuantity} />
          <Button className="flex-1 basis-60" onClick={handleAdd}>
            Adicionar por {formatMoney(pack.priceInCents * quantity)}
          </Button>
        </div>
        <p role="status" className="-mt-3 min-h-6">
          {wasAdded && (
            <>
              Adicionado.{' '}
              <Link href="/carrinho/" className="font-semibold underline underline-offset-4">
                Ver carrinho
              </Link>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
