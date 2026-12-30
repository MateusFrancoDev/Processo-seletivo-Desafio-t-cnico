import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { PaymentConfig } from '@/config/payment';
import { useCart } from '@/store/cart';
import { CheckoutView } from './CheckoutView';
import { QueryProvider } from './QueryProvider';

const sandbox: PaymentConfig = { mode: 'sandbox', appId: 'app', publicKey: 'Pagsmile_pk_x' };
const address = {
  logradouro: 'Avenida Paulista',
  bairro: 'Bela Vista',
  localidade: 'São Paulo',
  uf: 'SP',
};
const longWait = { timeout: 6000 };

function renderCheckout(config: PaymentConfig = { mode: 'mock' }) {
  render(
    <QueryProvider>
      <CheckoutView config={config} />
    </QueryProvider>,
  );
  return userEvent.setup();
}

const button = (name: string | RegExp) => screen.getByRole('button', { name });

beforeEach(() => {
  useCart.setState({ items: [{ slug: 'desincrustante-acido', liters: 20, quantity: 1 }] });
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => address }));
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
  delete window.Pagsmile;
});

describe('formulário', () => {
  it('pede um produto quando o carrinho está vazio', () => {
    useCart.setState({ items: [] });
    renderCheckout();
    expect(screen.getByRole('heading', { name: /carrinho está vazio/ })).toBeInTheDocument();
  });

  it('mostra os erros e foca o primeiro campo', async () => {
    const user = renderCheckout();
    await user.click(button(/^pagar/i));
    expect(screen.getByRole('alert')).toHaveTextContent('Falta corrigir 15 campos.');
    expect(screen.getByLabelText('Nome completo')).toHaveFocus();
    expect(screen.getByLabelText('CPF')).toHaveAccessibleDescription(/CPF tem 11 números/);
  });

  it('preenche o endereço pelo CEP', async () => {
    const user = renderCheckout();
    await user.type(screen.getByLabelText('CEP'), '01310100');
    await waitFor(() => expect(screen.getByLabelText('Rua')).toHaveValue('Avenida Paulista'));
  });

  it('tenta de novo e libera o preenchimento manual quando o CEP falha', async () => {
    vi.mocked(fetch).mockRejectedValue(new TypeError('offline'));
    const user = renderCheckout();
    await user.type(screen.getByLabelText('CEP'), '01310100');
    expect(await screen.findByText(/busca de CEP está fora do ar/, {}, longWait)).toBeVisible();
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});

describe('número do cartão', () => {
  const cardInput = () => screen.getByLabelText<HTMLInputElement>('Número do cartão');

  it('mantém o cursor no lugar ao completar um número que faltou no meio', async () => {
    const user = renderCheckout();
    await user.type(cardInput(), '411111111111111');
    // Faltaram dois dígitos diferentes no meio: "23" entra depois de "4111 1".
    await user.type(cardInput(), '23', { initialSelectionStart: 6, initialSelectionEnd: 6 });
    expect(cardInput().value.replace(/ /g, '')).toMatch(/^4111123/);
  });

  it.each([
    ['aceita na simulação', { mode: 'mock' } as PaymentConfig, false],
    ['recusa no sandbox', sandbox, true],
  ])('número inventado: %s', async (_name, config, isRefused) => {
    const user = renderCheckout(config);
    await user.type(cardInput(), '5500223366554888');
    await user.tab();
    expect(screen.queryByText(/número de cartão não é válido/) !== null).toBe(isRefused);
  });

  it.each([
    ['aceita na simulação', { mode: 'mock' } as PaymentConfig, false],
    ['recusa no sandbox', sandbox, true],
  ])('CPF inventado: %s', async (_name, config, isRefused) => {
    const user = renderCheckout(config);
    await user.type(screen.getByLabelText('CPF'), '12345678900');
    await user.tab();
    expect(screen.queryByText(/CPF não é válido/) !== null).toBe(isRefused);
  });

  it('limita o CVV a 3 números, ou 4 no American Express', async () => {
    const user = renderCheckout();
    const cvv = screen.getByLabelText('CVV');
    await user.type(cvv, '12345');
    expect(cvv).toHaveValue('123');
    await user.type(cardInput(), '37');
    await user.type(cvv, '45');
    expect(cvv).toHaveValue('1234');
  });

  it('refaz a conferência da validade quando o ano muda', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 5, 15) });
    const user = renderCheckout();
    await user.selectOptions(screen.getByLabelText('Mês'), '01');
    await user.selectOptions(screen.getByLabelText('Ano'), '2026');
    await user.tab();
    expect(screen.getByText('Este cartão está vencido.')).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText('Ano'), '2027');
    expect(screen.queryByText('Este cartão está vencido.')).not.toBeInTheDocument();
  });

  it('na simulação ainda avisa quando falta número', async () => {
    const user = renderCheckout();
    await user.type(cardInput(), '550022336655488');
    await user.tab();
    expect(screen.getByText(/Falta 1 número/)).toBeInTheDocument();
  });

  it('mostra a bandeira e troca quando os dígitos mudam', async () => {
    const user = renderCheckout();
    await user.type(cardInput(), '4');
    expect(screen.getByRole('img', { name: 'Visa' })).toBeInTheDocument();
    await user.clear(cardInput());
    await user.type(cardInput(), '51');
    expect(screen.getByRole('img', { name: 'Mastercard' })).toBeInTheDocument();
    expect(screen.queryByRole('img', { name: 'Visa' })).not.toBeInTheDocument();
  });

  it('apaga o dígito certo ao passar pelo espaço', async () => {
    const user = renderCheckout();
    await user.type(cardInput(), '12345678');
    await user.type(cardInput(), '{Backspace}{Backspace}', {
      initialSelectionStart: 5,
      initialSelectionEnd: 5,
    });
    expect(cardInput()).toHaveValue('1235 678');
  });
});

describe('pagamento simulado', () => {
  it('passa pelo carregamento, avisa que é simulação e esvazia o carrinho', async () => {
    const user = renderCheckout();
    await user.click(button(/dados de teste/i));
    await user.click(button(/^pagar/i));

    expect(button('Conectando…')).toBeDisabled();
    expect(button(/dados de teste/i)).toBeDisabled();
    expect(await screen.findByText(/Pagamento iniciado/, {}, longWait)).toBeInTheDocument();
    const title = await screen.findByRole(
      'heading',
      { name: 'Simulação: pagamento aprovado' },
      longWait,
    );
    expect(title).toHaveFocus();
    expect(screen.getByText(/Nenhum pagamento aconteceu/)).toBeInTheDocument();
    expect(screen.getByText(/1 × Desincrustante ácido/)).toBeInTheDocument();
    expect(useCart.getState().items).toEqual([]);
  }, 15_000);

  it('cancela mantendo o carrinho e os dados da pessoa, sem os do cartão', async () => {
    const user = renderCheckout();
    await user.click(button(/dados de teste/i));
    await user.click(button(/^pagar/i));
    await user.click(button('Cancelar'));
    await screen.findByRole('heading', { name: 'Simulação: pagamento cancelado' });
    await user.click(button('Tentar de novo'));

    expect(screen.getByLabelText('Nome completo')).toHaveValue('Test User Name');
    expect(screen.getByLabelText('Número do cartão')).toHaveValue('');
    expect(useCart.getState().items).toHaveLength(1);
  });
});

describe('sandbox', () => {
  async function pay() {
    const user = renderCheckout(sandbox);
    await user.type(screen.getByLabelText('prepay_id da ordem'), 'PRE1');
    await user.click(button(/dados de teste/i));
    await user.click(button(/^pagar/i));
    return user;
  }

  it('mantém os campos do cartão para o SDK e não anuncia aprovação', async () => {
    let cardNumber = '';
    window.Pagsmile = {
      setPublishableKey: async ({ fields }) => ({
        createOrder: async () => {
          const input = document.getElementById(fields.card_number.id_selector);
          cardNumber = (input as HTMLInputElement).value;
          return { status: 'success', query: true };
        },
      }),
    };
    await pay();
    expect(await screen.findByRole('heading', { name: 'Pagamento enviado' })).toBeInTheDocument();
    expect(cardNumber).toBe('4000 0000 0000 0002');
    expect(screen.queryByText(/aprovado/i)).not.toBeInTheDocument();
  });

  it('guarda o prepay_id se nada foi enviado', async () => {
    window.Pagsmile = { setPublishableKey: () => Promise.reject(new Error('offline')) };
    const user = await pay();
    await user.click(await screen.findByRole('button', { name: 'Tentar de novo' }));
    expect(screen.getByLabelText('prepay_id da ordem')).toHaveValue('PRE1');
  });

  it('mantém o carrinho depois de uma recusa e pede outro prepay_id', async () => {
    window.Pagsmile = {
      setPublishableKey: async () => ({
        createOrder: () => Promise.reject({ status: 'failed', message: 'refused' }),
      }),
    };
    await pay();
    expect(await screen.findByText(/crie outro prepay_id/)).toBeInTheDocument();
    expect(useCart.getState().items).toHaveLength(1);
  });
});
