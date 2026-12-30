import type { Metadata } from 'next';
import { ProductColumn } from '@/components/ProductColumn';
import { products } from '@/domain/catalog';

export const metadata: Metadata = { alternates: { canonical: '/' } };

/** Altura de cada coluna no desktop. Sobe junto com o pH, do ácido ao alcalino. */
const levels = ['lg:h-[50%]', 'lg:h-[60%]', 'lg:h-[76%]', 'lg:h-[90%]'];

export default function HomePage() {
  return (
    <div className="relative lg:-mt-20 lg:h-dvh lg:min-h-172">
      <div className="px-5 pt-6 pb-12 lg:absolute lg:top-24 lg:left-0 lg:w-1/2 lg:p-0 lg:pl-10">
        <h1 className="display text-[2.125rem] sm:text-5xl lg:text-[clamp(2.25rem,3.5vw,4rem)]">
          Químicos concentrados. A água fica por sua conta.
        </h1>
        <p className="mt-4 max-w-[44ch] text-lg lg:pr-6">
          Quatro produtos para limpeza industrial, do ácido ao alcalino. Escolha pelo pH.
        </p>
      </div>

      <ul className="grid gap-5 lg:h-full lg:grid-cols-4 lg:items-end lg:gap-0">
        {products.map((product, index) => (
          <li key={product.slug} className={levels[index]}>
            <ProductColumn product={product} />
          </li>
        ))}
      </ul>
    </div>
  );
}
