'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import type { PaymentConfig } from '@/config/payment';
import {
  getCartLines,
  getCartTotal,
  hasIncompatibleProducts,
  type CartLine,
} from '@/domain/cart';
import { formatMoney, onlyDigits } from '@/domain/format';
import { useCheckoutForm } from '@/hooks/useCheckoutForm';
import { usePayment } from '@/hooks/usePayment';
import { createMockGateway, type MockScenario } from '@/payments/mockGateway';
import { createPagsmileGateway } from '@/payments/pagsmileGateway';
import { useCart, useCartReady } from '@/store/cart';
import { IncompatibleWarning } from '../IncompatibleWarning';
import { Button, ButtonLink } from '../ui/Button';
import { CardFields } from './CardFields';
import { CustomerFields } from './CustomerFields';
import { OrderSummary } from './OrderSummary';
import { PaymentResult } from './PaymentResult';
import { TestPanel } from './TestPanel';

export function CheckoutView({ config }: { config: PaymentConfig }) {
  const isReady = useCartReady();
  const { items, clear } = useCart();
  const form = useCheckoutForm(config.mode === 'sandbox');
  const payment = usePayment();
  const [scenario, setScenario] = useState<MockScenario>('approved');
  // Cópia do pedido no momento do envio: o carrinho pode ser limpo ou mudar em outra aba.
  const [sentLines, setSentLines] = useState<CartLine[] | null>(null);

  const { phase } = payment.state;
  const lines = phase !== 'idle' && sentLines ? sentLines : getCartLines(items);
  const total = getCartTotal(lines);
  const isBusy = phase === 'preparing' || phase === 'processing';
  const errorCount = Object.values(form.errors).filter(Boolean).length;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const firstInvalid = form.validateAll();
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus();
      return;
    }

    setSentLines(lines);
    const gateway =
      config.mode === 'sandbox' ? createPagsmileGateway(config) : createMockGateway(scenario);
    // Os dados do cartão não passam por aqui: o SDK lê direto dos campos.
    const outcome = await payment.pay(gateway, {
      prepayId: form.values.prepayId.trim(),
      customer: {
        email: form.values.email.trim(),
        phone: onlyDigits(form.values.phone),
        cpf: onlyDigits(form.values.cpf),
        postalCode: onlyDigits(form.values.cep),
      },
    });
    if (!outcome) return;

    form.clearCard();
    const { status } = outcome;
    // Se nada foi enviado, a ordem continua valendo para a próxima tentativa.
    if (status !== 'canceled' && status !== 'error') form.update({ prepayId: '' });
    // Pode ter havido cobrança: esvazia o carrinho para ninguém pagar duas vezes.
    if (status === 'approved' || status === 'submitted' || status === 'unknown') clear();
  }

  if (payment.state.phase === 'done') {
    return (
      <div className="grid gap-10 lg:grid-cols-[1fr_24rem] lg:gap-14">
        <PaymentResult
          outcome={payment.state.outcome}
          isMock={config.mode === 'mock'}
          onRetry={payment.reset}
        />
        <OrderSummary lines={lines} />
      </div>
    );
  }

  if (!isReady) return <p role="status">Carregando seu pedido…</p>;
  if (lines.length === 0) {
    return (
      <div className="grid justify-items-start gap-6">
        <h1 className="display text-4xl">Seu carrinho está vazio</h1>
        <p className="text-lg">Escolha um produto antes de pagar.</p>
        <ButtonLink href="/">Ver produtos</ButtonLink>
      </div>
    );
  }

  return (
    <>
      {/* Some durante o pagamento, para ninguém sair da página sem querer. */}
      {!isBusy && (
        <Link
          href="/carrinho/"
          className="mb-4 inline-block py-2 font-semibold underline underline-offset-4"
        >
          Voltar para o carrinho
        </Link>
      )}
      <h1 className="display mb-8 text-4xl lg:text-6xl">Finalizar compra</h1>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-14">
        <div className="grid content-start gap-6 lg:order-2">
          <OrderSummary lines={lines} />
          {hasIncompatibleProducts(lines) && <IncompatibleWarning />}
          <fieldset disabled={isBusy} className="min-w-0">
            <TestPanel
              mode={config.mode}
              form={form}
              orderAmount={(total / 100).toFixed(2)}
              scenario={scenario}
              onScenarioChange={setScenario}
            />
          </fieldset>
        </div>

        <form noValidate onSubmit={handleSubmit} className="max-w-2xl">
          {/* Os campos ficam na tela durante o envio porque o SDK lê os valores do DOM. */}
          <fieldset disabled={isBusy} className="grid min-w-0 gap-10">
            <CustomerFields form={form} />
            <CardFields form={form} />
          </fieldset>

          <div className="mt-9 flex flex-wrap gap-3">
            {errorCount > 0 && (
              <p role="alert" className="basis-full font-semibold text-danger">
                {errorCount === 1
                  ? 'Falta corrigir 1 campo.'
                  : `Falta corrigir ${errorCount} campos.`}
              </p>
            )}
            <Button type="submit" disabled={isBusy} className="flex-1 basis-64">
              {isBusy && (
                <span
                  aria-hidden="true"
                  className="size-4.5 animate-spin rounded-full border-3 border-white/35 border-t-white"
                />
              )}
              {phase === 'idle' && `Pagar ${formatMoney(total)}`}
              {phase === 'preparing' && 'Conectando…'}
              {phase === 'processing' && 'Processando pagamento…'}
            </Button>
            {phase === 'preparing' && (
              <Button variant="outline" onClick={payment.cancel}>
                Cancelar
              </Button>
            )}
            <p role="status" className="basis-full">
              {phase === 'preparing' && 'Preparando uma conexão segura. Você ainda pode cancelar.'}
              {phase === 'processing' && 'Pagamento iniciado. Não feche esta página.'}
            </p>
          </div>
        </form>
      </div>
    </>
  );
}
