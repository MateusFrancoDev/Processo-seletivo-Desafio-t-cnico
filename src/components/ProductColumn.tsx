import Link from 'next/link';
import type { CSSProperties } from 'react';
import type { Product } from '@/domain/catalog';
import { formatMoney } from '@/domain/format';
import { Meniscus } from './ui/Meniscus';

/** Produto como coluna de líquido na cor do indicador de pH. */
export function ProductColumn({ product }: { product: Product }) {
  return (
    <article
      style={{ '--tone': product.tone } as CSSProperties}
      className="group relative flex h-full flex-col justify-between gap-5 bg-(--tone) p-5 text-white lg:p-8"
    >
      <div className="absolute inset-x-0 top-0 text-(--tone)">
        <Meniscus />
      </div>
      <p className="display text-5xl lg:text-6xl">pH {product.ph}</p>
      <div>
        <h2 className="text-2xl leading-tight font-bold">
          <Link
            href={`/produtos/${product.slug}/`}
            className="underline-offset-4 outline-white! group-hover:underline after:absolute after:inset-0"
          >
            {product.name}
          </Link>
        </h2>
        <p className="mt-2 max-w-[38ch]">{product.summary}</p>
        <p className="mt-4 font-semibold">
          {product.packages[0].liters} litros por {formatMoney(product.packages[0].priceInCents)}
        </p>
      </div>
    </article>
  );
}
