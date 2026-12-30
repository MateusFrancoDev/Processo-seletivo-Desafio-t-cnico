import type { Metadata } from 'next';
import { CartView } from '@/components/CartView';

export const metadata: Metadata = { title: 'Carrinho', robots: { index: false } };

export default function CartPage() {
  return (
    <div className="mx-auto min-h-[70dvh] max-w-384 px-5 pt-4 pb-16 lg:px-10">
      <h1 className="display mb-9 text-4xl lg:text-6xl">Carrinho</h1>
      <CartView />
    </div>
  );
}
