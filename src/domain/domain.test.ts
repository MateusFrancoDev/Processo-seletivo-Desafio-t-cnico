import { getCartLines, getCartTotal, hasIncompatibleProducts, MAX_QUANTITY } from './cart';
import { getYieldInLiters, products } from './catalog';
import { getCardBrand, maskCardNumber } from './cardBrand';
import { emptyValues, getTestValues } from './checkoutForm';
import { formatMoney, maskCep, maskCpf, maskPhone } from './format';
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

describe('bandeira do cartão', () => {
  it.each([
    ['4', 'visa'],
    ['51', 'mastercard'],
    ['2221', 'mastercard'],
    ['34', 'amex'],
    ['401178', 'elo'],
    ['650031', 'elo'],
    ['606282', 'hipercard'],
    ['36', 'diners'],
    ['6011', 'discover'],
    ['3528', 'jcb'],
  ])('%s é %s', (digits, id) => expect(getCardBrand(digits)?.id).toBe(id));

  it('não chuta quando ainda não dá para saber', () => {
    expect(getCardBrand('')).toBeUndefined();
    expect(getCardBrand('5')).toBeUndefined();
    expect(getCardBrand('222')).toBeUndefined();
  });

  it('limita e agrupa os números conforme a bandeira', () => {
    expect(maskCardNumber('3782822463100059')).toBe('3782 822463 10005');
    expect(maskCardNumber('55555555555544449')).toBe('5555 5555 5555 4444');
    expect(maskCardNumber('40000000000000029')).toBe('4000 0000 0000 0002');
    expect(maskCardNumber('99999999999999999')).toBe('9999 9999 9999 9999');
  });
});

describe('validação', () => {
  it('avisa quantos números faltam no cartão', () => {
    const messageFor = (cardNumber: string) =>
      validateCheckout({ ...emptyValues, cardNumber }, { requirePrepayId: false }).cardNumber;
    expect(messageFor('4000 0000 0000 000')).toBe('Falta 1 número. O cartão Visa tem 16.');
    expect(messageFor('4000 0000 0000 0003')).toMatch(/não é válido/);
    expect(messageFor('3782 822463 10005')).toBeUndefined();
  });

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
