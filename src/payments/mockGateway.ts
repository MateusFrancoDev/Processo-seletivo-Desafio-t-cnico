import type { PaymentGateway, PaymentStatus } from './types';

/** Resultado que o avaliador escolhe na tela. */
export type MockScenario = Exclude<PaymentStatus, 'canceled'>;

/** Resolve true se passou o tempo e false se foi cancelado antes. */
function wait(ms: number, signal?: AbortSignal): Promise<boolean> {
  return new Promise((resolve) => {
    if (signal?.aborted) return resolve(false);
    const onAbort = () => {
      clearTimeout(timer);
      resolve(false);
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve(true);
    }, ms);
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

/** Simulação local. Não faz nenhuma requisição e não recebe os dados do cartão. */
export function createMockGateway(scenario: MockScenario, delayMs = 1800): PaymentGateway {
  return {
    async pay(_request, { signal, onSubmitted }) {
      if (!(await wait(delayMs, signal))) return { status: 'canceled' };
      // Erro acontece antes do envio, como uma falha ao baixar o SDK.
      if (scenario === 'error') return { status: 'error' };

      onSubmitted();
      await wait(delayMs);
      return { status: scenario };
    },
  };
}
