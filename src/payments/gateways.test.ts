import { createMockGateway } from './mockGateway';
import { createPagsmileGateway } from './pagsmileGateway';
import type { PaymentRequest } from './types';

const request: PaymentRequest = {
  prepayId: 'prepay-1',
  customer: {
    email: 'teste@example.com',
    phone: '11999990000',
    cpf: '11032341882',
    postalCode: '01310100',
  },
};

function options() {
  const controller = new AbortController();
  return { controller, signal: controller.signal, onSubmitted: vi.fn() };
}

describe('pagsmileGateway', () => {
  const createOrder = vi.fn();
  const setPublishableKey = vi.fn();
  const gateway = createPagsmileGateway({ appId: 'app', publicKey: 'Pagsmile_pk_x' });

  beforeEach(() => {
    createOrder.mockReset();
    setPublishableKey.mockReset().mockResolvedValue({ createOrder });
    window.Pagsmile = { setPublishableKey };
  });
  afterEach(() => {
    delete window.Pagsmile;
    document.head.querySelectorAll('script').forEach((script) => script.remove());
  });

  it('inicia o SDK em sandbox com a ordem e os IDs dos campos', async () => {
    createOrder.mockResolvedValue({ status: 'success', query: true });
    await gateway.pay(request, options());

    expect(setPublishableKey).toHaveBeenCalledWith(
      expect.objectContaining({
        app_id: 'app',
        env: 'sandbox',
        region_code: 'BRA',
        prepay_id: 'prepay-1',
        fields: expect.objectContaining({ card_number: { id_selector: 'cardNumber' } }),
      }),
    );
    expect(createOrder).toHaveBeenCalledWith(expect.objectContaining({ payer_id: '11032341882' }));
  });

  it('trata "success" como enviado, nunca como aprovado', async () => {
    createOrder.mockResolvedValue({ status: 'success', query: true });
    const opts = options();
    expect(await gateway.pay(request, opts)).toEqual({ status: 'submitted' });
    expect(opts.onSubmitted).toHaveBeenCalledOnce();
  });

  it('separa recusa de falha sem resposta', async () => {
    createOrder.mockRejectedValueOnce({ status: 'failed', message: 'card refused' });
    expect(await gateway.pay(request, options())).toEqual({
      status: 'declined',
      detail: 'card refused',
    });

    createOrder.mockRejectedValueOnce(new Error('Network Error'));
    expect((await gateway.pay(request, options())).status).toBe('unknown');
  });

  it('devolve erro seguro quando o SDK não inicia', async () => {
    setPublishableKey.mockRejectedValue(new Error('invalid app_id'));
    const opts = options();
    expect(await gateway.pay(request, opts)).toEqual({ status: 'error', detail: 'invalid app_id' });
    expect(opts.onSubmitted).not.toHaveBeenCalled();
  });

  it('devolve erro quando o script não baixa', async () => {
    delete window.Pagsmile;
    const result = gateway.pay(request, options());
    document.head.querySelector('script')!.dispatchEvent(new Event('error'));
    expect((await result).status).toBe('error');
  });

  it('não envia nada se a pessoa cancelar antes', async () => {
    const opts = options();
    opts.controller.abort();
    expect(await gateway.pay(request, opts)).toEqual({ status: 'canceled' });
    expect(createOrder).not.toHaveBeenCalled();
  });
});

describe('mockGateway', () => {
  it.each(['approved', 'submitted', 'declined', 'error', 'unknown'] as const)(
    'devolve o cenário %s',
    async (scenario) => {
      expect(await createMockGateway(scenario, 0).pay(request, options())).toEqual({
        status: scenario,
      });
    },
  );

  it('cancela durante a preparação', async () => {
    const opts = options();
    const result = createMockGateway('approved', 5000).pay(request, opts);
    opts.controller.abort();
    expect(await result).toEqual({ status: 'canceled' });
    expect(opts.onSubmitted).not.toHaveBeenCalled();
  });
});
