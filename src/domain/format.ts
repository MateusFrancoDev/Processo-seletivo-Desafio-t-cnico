import { getCardBrand } from './cardBrand';

export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '');
}

export function formatMoney(cents: number): string {
  return (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function maskCpf(value: string): string {
  return onlyDigits(value)
    .slice(0, 11)
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

export function maskPhone(value: string): string {
  const digits = onlyDigits(value).slice(0, 11);
  if (digits.length <= 2) return digits;
  const ddd = digits.slice(0, 2);
  const number = digits.slice(2);
  const split = number.length > 8 ? 5 : 4;
  return number.length > split
    ? `(${ddd}) ${number.slice(0, split)}-${number.slice(split)}`
    : `(${ddd}) ${number}`;
}

export function maskCep(value: string): string {
  return onlyDigits(value)
    .slice(0, 8)
    .replace(/(\d{5})(\d)/, '$1-$2');
}

export function maskCardNumber(value: string): string {
  const brand = getCardBrand(value);
  const digits = onlyDigits(value).slice(0, brand?.lengths.at(-1) ?? 19);
  // No American Express os números são impressos em grupos de 4, 6 e 5.
  if (brand?.id === 'amex') {
    return [digits.slice(0, 4), digits.slice(4, 10), digits.slice(10)].filter(Boolean).join(' ');
  }
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

/** Onde o cursor deve ficar depois da máscara: após os mesmos caracteres de antes dela. */
export function getMaskedCaret(
  mask: (value: string) => string,
  value: string,
  caret: number,
): number {
  const masked = mask(value);
  if (caret >= value.length) return masked.length;

  let remaining = mask(value.slice(0, caret)).replace(/[^\dA-Z]/gi, '').length;
  let position = 0;
  while (remaining > 0 && position < masked.length) {
    if (/[\dA-Z]/i.test(masked[position])) remaining--;
    position++;
  }
  return position;
}
