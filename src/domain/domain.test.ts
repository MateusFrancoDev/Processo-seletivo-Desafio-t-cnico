import { getCartLines, getCartTotal, hasIncompatibleProducts, MAX_QUANTITY } from './cart';
import { getYieldInLiters, products } from './catalog';
import { emptyValues, getTestValues } from './checkoutForm';
import { formatMoney, maskCardNumber, maskCep, maskCpf, maskPhone } from './format';
import { isCardExpired, isValidCardNumber, isValidCpf, validateCheckout } from './validation';

describe('catálogo', () => {
  it('soma produto e água no rendimento', () => {
    expect(getYieldInLiters(20, 10)).toBe(220);
  });

  it('mantém a diluição recomendada dentro da faixa', () => {
    for (const { dilution } of products) {
      expect(dilution.recommended).toBeGreaterThanOrEqual(dilution.min);
      expect(dilution.recommended).toBeLessThanOrEqual(dilution.max);
    }
  });
});

describe('carrinho', () => {
  it('calcula o total com o preço do catálogo', () => {
    const lines = getCartLines([
      { slug: 'detergente-neutro', liters: 5, quantity: 2 },
      { slug: 'desincrustante-acido', liters: 20, quantity: 1 },
    ]);
    expect(getCartTotal(lines)).toBe(4200 * 2 + 29800);
  });

  it('ignora itens inválidos e limita a quantidade', () => {
    const lines = getCartLines([
      { slug: 'nao-existe', liters: 5, quantity: 1 },
      { slug: 'detergente-neutro', liters: 7, quantity: 1 },
      { slug: 'detergente-neutro', liters: 5, quantity: -3 },
      { slug: 'detergente-neutro', liters: 20, quantity: 999 },
    ]);
    expect(lines).toHaveLength(1);
    expect(lines[0].quantity).toBe(MAX_QUANTITY);
  });

  it('avisa só quando há ácido e alcalino juntos', () => {
    const lines = (...slugs: string[]) =>
      getCartLines(slugs.map((slug) => ({ slug, liters: 5, quantity: 1 })));
    expect(hasIncompatibleProducts(lines('desincrustante-acido', 'detergente-neutro'))).toBe(false);
    expect(hasIncompatibleProducts(lines('desincrustante-acido', 'desengraxante-alcalino'))).toBe(
      true,
    );
  });
});

describe('máscaras', () => {
  it('formata enquanto a pessoa digita', () => {
    expect(maskCpf('11032341882')).toBe('110.323.418-82');
    expect(maskPhone('11999990000')).toBe('(11) 99999-0000');
    expect(maskPhone('1133330000')).toBe('(11) 3333-0000');
    expect(maskCep('01310100')).toBe('01310-100');
    expect(maskCardNumber('4000000000000002')).toBe('4000 0000 0000 0002');
    expect(formatMoney(248000).replace(/\s/g, ' ')).toBe('R$ 2.480,00');
  });
});

describe('validação', () => {
  it('confere os dígitos verificadores do CPF', () => {
    expect(isValidCpf('110.323.418-82')).toBe(true);
    expect(isValidCpf('110.323.418-83')).toBe(false);
    expect(isValidCpf('111.111.111-11')).toBe(false);
  });

  it('confere o número e a validade do cartão', () => {
    expect(isValidCardNumber('4000 0000 0000 0002')).toBe(true);
    expect(isValidCardNumber('4000 0000 0000 0003')).toBe(false);
    expect(isCardExpired('12', '2026', new Date(2026, 11, 31))).toBe(false);
    expect(isCardExpired('12', '2026', new Date(2027, 0, 1))).toBe(true);
  });

  it('aceita os dados de teste e aponta os campos vazios', () => {
    const testValues = { ...getTestValues(), prepayId: '' };
    expect(validateCheckout(testValues, { requirePrepayId: false })).toEqual({});
    expect(Object.keys(validateCheckout(testValues, { requirePrepayId: true }))).toEqual([
      'prepayId',
    ]);
    expect(Object.keys(validateCheckout(emptyValues, { requirePrepayId: false }))).toHaveLength(15);
  });
});
