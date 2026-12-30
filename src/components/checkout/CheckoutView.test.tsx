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
    expect(screen.getByLabelText('CPF')).toHaveAccessibleDescription(/CPF não é válido/);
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

describe('pagamento simulado', () => {
  it('passa pelo carregamento, avisa que é simulação e esvazia o carrinho', async () => {
    const user = renderCheckout();
    await user.click(button(/dados de teste/i));
    await user.click(button(/^pagar/i));

    expect(button('Conectando…')).toBeDisabled();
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
