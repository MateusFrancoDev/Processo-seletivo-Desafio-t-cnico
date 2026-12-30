import { useCart } from './cart';

const item = { slug: 'detergente-neutro', liters: 5, quantity: 1 };
const { add, setQuantity, remove, clear } = useCart.getState();

beforeEach(() => clear());

it('soma a quantidade quando o item já está no carrinho', () => {
  add(item);
  add({ ...item, quantity: 2 });
  add({ ...item, liters: 20 });
  expect(useCart.getState().items.map(({ quantity }) => quantity)).toEqual([3, 1]);
});

it('mantém a quantidade entre 1 e 20', () => {
  add(item);
  setQuantity('detergente-neutro-5', 0);
  expect(useCart.getState().items[0].quantity).toBe(1);
  setQuantity('detergente-neutro-5', 50);
  expect(useCart.getState().items[0].quantity).toBe(20);
});

it('remove itens e salva só os produtos no navegador', () => {
  add(item);
  expect(JSON.parse(localStorage.getItem('menisco-carrinho')!).state).toEqual({ items: [item] });
  remove('detergente-neutro-5');
  expect(useCart.getState().items).toEqual([]);
});
