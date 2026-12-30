import type { CARD_FIELD_IDS } from './types';

const SDK_URL = 'https://res.pagsmile.com/lib/js/pagsmile.min.js';
const TIMEOUT_MS = 15_000;

interface PagsmileSettings {
  app_id: string;
  public_key: string;
  env: 'sandbox';
  region_code: 'BRA';
  prepay_id: string;
  fields: Record<keyof typeof CARD_FIELD_IDS, { id_selector: string }>;
}

interface PagsmileOrderOptions {
  email: string;
  phone: string;
  postal_code: string;
  /** No Brasil, o CPF. */
  payer_id: string;
}

export interface PagsmileSdk {
  setPublishableKey(settings: PagsmileSettings): Promise<{
    createOrder(options: PagsmileOrderOptions): Promise<{ status: string; query?: boolean }>;
  }>;
}

declare global {
  interface Window {
    Pagsmile?: PagsmileSdk;
  }
}

let pending: Promise<PagsmileSdk> | null = null;

/** Baixa o SDK uma vez, e só quando alguém vai pagar. */
export function loadPagsmile(): Promise<PagsmileSdk> {
  if (window.Pagsmile) return Promise.resolve(window.Pagsmile);

  pending ??= new Promise<PagsmileSdk>((resolve, reject) => {
    const script = document.createElement('script');
    const fail = (message: string) => {
      clearTimeout(timer);
      script.remove();
      pending = null; // permite tentar de novo
      reject(new Error(message));
    };
    const timer = setTimeout(() => fail('O SDK da Pagsmile demorou demais.'), TIMEOUT_MS);

    script.src = SDK_URL;
    script.async = true;
    script.onerror = () => fail('Não foi possível baixar o SDK da Pagsmile.');
    script.onload = () => {
      if (!window.Pagsmile) return fail('O SDK da Pagsmile não iniciou.');
      clearTimeout(timer);
      resolve(window.Pagsmile);
    };
    document.head.append(script);
  });

  return pending;
}
