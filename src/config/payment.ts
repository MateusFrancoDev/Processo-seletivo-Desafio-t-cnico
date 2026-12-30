export type PaymentConfig =
  | { mode: 'mock' }
  | { mode: 'sandbox'; appId: string; publicKey: string };

type PaymentEnv = Partial<
  Record<
    | 'NEXT_PUBLIC_PAYMENT_MODE'
    | 'NEXT_PUBLIC_PAGSMILE_APP_ID'
    | 'NEXT_PUBLIC_PAGSMILE_PUBLIC_KEY',
    string
  >
>;

/**
 * Configuração errada falha alto. Se o sandbox caísse no mock em silêncio,
 * alguém poderia achar que testou a integração real.
 */
export function readPaymentConfig(env: PaymentEnv): PaymentConfig {
  const mode = env.NEXT_PUBLIC_PAYMENT_MODE?.trim() || 'mock';
  if (mode === 'mock') return { mode };
  if (mode !== 'sandbox') {
    throw new Error(`NEXT_PUBLIC_PAYMENT_MODE deve ser "mock" ou "sandbox", mas está "${mode}".`);
  }

  const appId = env.NEXT_PUBLIC_PAGSMILE_APP_ID?.trim();
  const publicKey = env.NEXT_PUBLIC_PAGSMILE_PUBLIC_KEY?.trim();
  if (!appId || !publicKey) {
    throw new Error(
      'O modo sandbox precisa de NEXT_PUBLIC_PAGSMILE_APP_ID e NEXT_PUBLIC_PAGSMILE_PUBLIC_KEY no arquivo .env.',
    );
  }
  // As chaves da Pagsmile têm prefixo: Pagsmile_pk_ é pública, Pagsmile_sk_ é secreta.
  if (publicKey.toLowerCase().includes('_sk_')) {
    throw new Error(
      'NEXT_PUBLIC_PAGSMILE_PUBLIC_KEY recebeu uma chave secreta. Troque pela pública (Pagsmile_pk_...) e gere uma nova security_key.',
    );
  }
  return { mode, appId, publicKey };
}

/** O Next troca cada process.env.NEXT_PUBLIC_* pelo valor no build, então os nomes vão por extenso. */
export function getPaymentConfig(): PaymentConfig {
  return readPaymentConfig({
    NEXT_PUBLIC_PAYMENT_MODE: process.env.NEXT_PUBLIC_PAYMENT_MODE,
    NEXT_PUBLIC_PAGSMILE_APP_ID: process.env.NEXT_PUBLIC_PAGSMILE_APP_ID,
    NEXT_PUBLIC_PAGSMILE_PUBLIC_KEY: process.env.NEXT_PUBLIC_PAGSMILE_PUBLIC_KEY,
  });
}
