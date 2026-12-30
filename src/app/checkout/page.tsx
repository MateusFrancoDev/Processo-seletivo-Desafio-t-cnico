import type { Metadata } from 'next';
import { CheckoutView } from '@/components/checkout/CheckoutView';
import { QueryProvider } from '@/components/checkout/QueryProvider';
import { getPaymentConfig } from '@/config/payment';

export const metadata: Metadata = { title: 'Finalizar compra', robots: { index: false } };

export default function CheckoutPage() {
  // Configuração errada derruba o build com a mensagem do que corrigir.
  const config = getPaymentConfig();
  return (
    <main className="mx-auto min-h-dvh max-w-384 px-5 pt-5 pb-16 lg:px-10">
      <QueryProvider>
        <CheckoutView config={config} />
      </QueryProvider>
    </main>
  );
}
