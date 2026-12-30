import { loadPagsmile } from './loadPagsmile';
import { CARD_FIELD_IDS, type PaymentGateway, type PaymentOutcome } from './types';

interface Credentials {
  appId: string;
  publicKey: string;
}

/** O 3DS pode abrir uma etapa do banco, por isso o limite é longo. */
const RESPONSE_TIMEOUT_MS = 5 * 60_000;

function getMessage(reason: unknown): string | undefined {
  if (typeof reason === 'object' && reason !== null && 'message' in reason) {
    return String(reason.message);
  }
  return undefined;
}

/** O SDK rejeita com { status: 'failed', message } quando a Pagsmile ou a validação dele recusa. */
function isRefusal(reason: unknown): boolean {
  return (
    typeof reason === 'object' &&
    reason !== null &&
    'status' in reason &&
    reason.status === 'failed'
  );
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error('A Pagsmile não respondeu a tempo.')), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

export function createPagsmileGateway({ appId, publicKey }: Credentials): PaymentGateway {
  return {
    async pay(request, { signal, onSubmitted }): Promise<PaymentOutcome> {
      let client;
      try {
        const sdk = await loadPagsmile();
        if (signal.aborted) return { status: 'canceled' };

        client = await sdk.setPublishableKey({
          app_id: appId,
          public_key: publicKey,
          env: 'sandbox',
          region_code: 'BRA',
          prepay_id: request.prepayId,
          fields: {
            card_name: { id_selector: CARD_FIELD_IDS.card_name },
            card_number: { id_selector: CARD_FIELD_IDS.card_number },
            expiration_month: { id_selector: CARD_FIELD_IDS.expiration_month },
            expiration_year: { id_selector: CARD_FIELD_IDS.expiration_year },
            cvv: { id_selector: CARD_FIELD_IDS.cvv },
          },
        });
      } catch (reason) {
        return { status: 'error', detail: getMessage(reason) };
      }
      if (signal.aborted) return { status: 'canceled' };

      onSubmitted();
      try {
        const result = await withTimeout(
          client.createOrder({
            email: request.customer.email,
            phone: request.customer.phone,
            postal_code: request.customer.postalCode,
            payer_id: request.customer.cpf,
          }),
          RESPONSE_TIMEOUT_MS,
        );
        // "success" quer dizer que a Pagsmile recebeu o pagamento. O resultado final
        // vem de /trade/query, que exige a security_key. Por isso nunca vira "approved" aqui.
        return result.status === 'success'
          ? { status: 'submitted' }
          : { status: 'unknown', detail: `Status recebido: ${result.status}` };
      } catch (reason) {
        return { status: isRefusal(reason) ? 'declined' : 'unknown', detail: getMessage(reason) };
      }
    },
  };
}
