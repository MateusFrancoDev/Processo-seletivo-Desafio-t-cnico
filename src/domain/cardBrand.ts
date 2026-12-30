import { onlyDigits } from './format';

export type CardBrandId =
  | 'visa'
  | 'mastercard'
  | 'elo'
  | 'amex'
  | 'hipercard'
  | 'diners'
  | 'discover'
  | 'jcb';

export interface CardBrand {
  id: CardBrandId;
  name: string;
  /** Quantos dígitos o número do cartão tem. */
  length: number;
  /** Faixas do começo do número. Os dois lados têm a mesma quantidade de dígitos. */
  ranges: [first: number, last: number][];
}

/** A ordem importa: Elo e Hipercard usam faixas que também parecem Visa, Discover ou Diners. */
const brands: CardBrand[] = [
  {
    id: 'elo',
    name: 'Elo',
    length: 16,
    ranges: [
      [401178, 401179],
      [431274, 431274],
      [438935, 438935],
      [451416, 451416],
      [457393, 457393],
      [457631, 457632],
      [504175, 504175],
      [506699, 506778],
      [509000, 509999],
      [627780, 627780],
      [636297, 636297],
      [636368, 636368],
      [650031, 650033],
      [650035, 650051],
      [650405, 650439],
      [650485, 650538],
      [650541, 650598],
      [650700, 650718],
      [650720, 650727],
      [650901, 650920],
      [651652, 651679],
      [655000, 655019],
      [655021, 655058],
    ],
  },
  {
    id: 'hipercard',
    name: 'Hipercard',
    length: 16,
    ranges: [
      [606282, 606282],
      [384100, 384100],
      [384140, 384140],
      [384160, 384160],
    ],
  },
  { id: 'amex', name: 'American Express', length: 15, ranges: [[34, 34], [37, 37]] },
  {
    id: 'diners',
    name: 'Diners Club',
    length: 14,
    ranges: [[300, 305], [36, 36], [38, 39]],
  },
  { id: 'jcb', name: 'JCB', length: 16, ranges: [[3528, 3589]] },
  {
    id: 'mastercard',
    name: 'Mastercard',
    length: 16,
    ranges: [[51, 55], [2221, 2720]],
  },
  {
    id: 'discover',
    name: 'Discover',
    length: 16,
    ranges: [[6011, 6011], [644, 649], [65, 65]],
  },
  { id: 'visa', name: 'Visa', length: 16, ranges: [[4, 4]] },
];

/** Quantos dígitos cabem no número. Sem bandeira conhecida, vale o padrão de 16. */
export function getCardLength(cardNumber: string): number {
  return getCardBrand(cardNumber)?.length ?? 16;
}

/** O código do American Express tem 4 números. O das outras bandeiras tem 3. */
export function getCvvLength(cardNumber: string): number {
  return getCardBrand(cardNumber)?.id === 'amex' ? 4 : 3;
}

/** Identifica a bandeira pelos primeiros dígitos, mesmo com o número incompleto. */
export function getCardBrand(value: string): CardBrand | undefined {
  const digits = onlyDigits(value);
  return brands.find(({ ranges }) =>
    ranges.some(([first, last]) => {
      const size = String(first).length;
      const prefix = Number(digits.slice(0, size));
      return digits.length >= size && prefix >= first && prefix <= last;
    }),
  );
}

export function maskCardNumber(value: string): string {
  const brand = getCardBrand(value);
  const digits = onlyDigits(value).slice(0, getCardLength(value));
  // No American Express os números são impressos em grupos de 4, 6 e 5.
  if (brand?.id === 'amex') {
    return [digits.slice(0, 4), digits.slice(4, 10), digits.slice(10)].filter(Boolean).join(' ');
  }
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}
