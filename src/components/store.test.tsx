import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getProduct } from '@/domain/catalog';
import { useCart } from '@/store/cart';
import { CartView } from './CartView';
import { ProductConfigurator } from './ProductConfigurator';

beforeEach(() => useCart.setState({ items: [] }));

it('recalcula o rendimento e adiciona a embalagem escolhida', async () => {
  const user = userEvent.setup();
  render(<ProductConfigurator product={getProduct('desincrustante-acido')!} />);
  expect(screen.getByText('55 litros')).toBeInTheDocument();

  await user.click(screen.getByRole('radio', { name: /20 litros/ }));
  fireEvent.change(screen.getByRole('slider', { name: 'Diluição' }), { target: { value: '4' } });
  expect(screen.getByText('100 litros')).toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: /adicionar por R\$\s298,00/i }));
  expect(useCart.getState().items).toEqual([
    { slug: 'desincrustante-acido', liters: 20, quantity: 1 },
  ]);
  expect(screen.getByRole('link', { name: 'Ver carrinho' })).toBeInTheDocument();
});

it('avisa sobre ácido com alcalino até um deles sair do carrinho', async () => {
  const user = userEvent.setup();
  useCart.setState({
    items: [
      { slug: 'desincrustante-acido', liters: 5, quantity: 1 },
      { slug: 'desengraxante-alcalino', liters: 5, quantity: 1 },
    ],
  });
  render(<CartView />);
  expect(screen.getByRole('note')).toHaveTextContent(/ácido e alcalino/);
  await user.click(screen.getByRole('button', { name: /remover desengraxante/i }));
  expect(screen.queryByRole('note')).not.toBeInTheDocument();
});
