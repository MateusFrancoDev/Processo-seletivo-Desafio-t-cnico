export interface PaymentRequest {
  /** Identifica a ordem na Pagsmile. Vale para uma única transação. */
  prepayId: string;
  customer: {
    email: string;
    phone: string;
    cpf: string;
    postalCode: string;
  };
}

/**
 * - approved: aprovado (só a simulação chega aqui, veja pagsmileGateway.ts)
 * - submitted: a gateway recebeu; a confirmação final acontece no servidor
 * - declined: a gateway recusou
 * - canceled: a pessoa desistiu antes do envio
 * - error: falhou antes do envio, então é seguro tentar de novo
 * - unknown: falhou depois do envio, então pode ter havido cobrança
 */
export type PaymentStatus =
  | 'approved'
  | 'submitted'
  | 'declined'
  | 'canceled'
  | 'error'
  | 'unknown';

export interface PaymentOutcome {
  status: PaymentStatus;
  /** Texto técnico devolvido pela gateway, quando existe. */
  detail?: string;
}

export interface PayOptions {
  /** Cancela enquanto o pagamento ainda não foi enviado. */
  signal: AbortSignal;
  /** Avisa que o pagamento saiu do navegador e não dá mais para cancelar. */
  onSubmitted: () => void;
}

/** Contrato único: a interface não sabe se fala com a Pagsmile ou com o mock. */
export interface PaymentGateway {
  pay(request: PaymentRequest, options: PayOptions): Promise<PaymentOutcome>;
}

/** IDs dos inputs do cartão. O SDK da Pagsmile lê os valores por eles. */
export const CARD_FIELD_IDS = {
  card_name: 'cardName',
  card_number: 'cardNumber',
  expiration_month: 'cardMonth',
  expiration_year: 'cardYear',
  cvv: 'cardCvv',
} as const;
