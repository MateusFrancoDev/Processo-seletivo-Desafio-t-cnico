import { readPaymentConfig } from './payment';

describe('readPaymentConfig', () => {
  it('usa o mock quando nada foi configurado', () => {
    expect(readPaymentConfig({})).toEqual({ mode: 'mock' });
  });

  it('não cai no mock em silêncio se faltar chave no sandbox', () => {
    expect(() => readPaymentConfig({ NEXT_PUBLIC_PAYMENT_MODE: 'sandbox' })).toThrow(/APP_ID/);
  });

  it('recusa chave secreta', () => {
    expect(() =>
      readPaymentConfig({
        NEXT_PUBLIC_PAYMENT_MODE: 'sandbox',
        NEXT_PUBLIC_PAGSMILE_APP_ID: '123',
        NEXT_PUBLIC_PAGSMILE_PUBLIC_KEY: 'Pagsmile_sk_abc',
      }),
    ).toThrow(/chave secreta/);
  });

  it('recusa um modo desconhecido, inclusive produção', () => {
    expect(() => readPaymentConfig({ NEXT_PUBLIC_PAYMENT_MODE: 'prod' })).toThrow(/mock/);
  });
});
