import { useCallback, useEffect, useRef, useState } from 'react';
import type { PaymentGateway, PaymentOutcome, PaymentRequest } from '../payments/types';

export type PaymentState =
  | { phase: 'idle' }
  /** Carregando a gateway. Ainda dá para cancelar. */
  | { phase: 'preparing' }
  /** Pagamento enviado, esperando a resposta. */
  | { phase: 'processing' }
  | { phase: 'done'; outcome: PaymentOutcome };

export function usePayment() {
  const [state, setState] = useState<PaymentState>({ phase: 'idle' });
  const controller = useRef<AbortController | null>(null);

  const pay = useCallback(async (gateway: PaymentGateway, request: PaymentRequest) => {
    if (controller.current) return null; // evita cobrança dupla em clique repetido
    const current = new AbortController();
    controller.current = current;
    setState({ phase: 'preparing' });

    const outcome = await gateway
      .pay(request, {
        signal: current.signal,
        onSubmitted: () => setState({ phase: 'processing' }),
      })
      .catch((): PaymentOutcome => ({ status: 'unknown' }));

    controller.current = null;
    setState({ phase: 'done', outcome });
    return outcome;
  }, []);

  const cancel = useCallback(() => controller.current?.abort(), []);
  const reset = useCallback(() => setState({ phase: 'idle' }), []);

  // Sair da tela antes do envio cancela o pagamento.
  useEffect(() => () => controller.current?.abort(), []);

  // Fechar a aba no meio do envio deixaria a pessoa sem saber o resultado.
  useEffect(() => {
    if (state.phase !== 'processing') return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [state.phase]);

  return { state, pay, cancel, reset };
}
