import { getCardBrand, getCardLength, getCvvLength } from './cardBrand';
import type { CheckoutValues, FieldErrors, FieldName } from './checkoutForm';
import { onlyDigits } from './format';

export function isValidCpf(value: string): boolean {
  const cpf = onlyDigits(value);
  if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) return false;

  const checkDigit = (length: number) => {
    let sum = 0;
    for (let i = 0; i < length; i++) sum += Number(cpf[i]) * (length + 1 - i);
    return ((sum * 10) % 11) % 10;
  };
  return checkDigit(9) === Number(cpf[9]) && checkDigit(10) === Number(cpf[10]);
}

function hasValidCardLength(value: string): boolean {
  return onlyDigits(value).length === getCardLength(value);
}

/** Algoritmo de Luhn: pega erro de digitação antes de chamar a gateway. */
export function isValidCardNumber(value: string): boolean {
  const digits = onlyDigits(value);
  if (!hasValidCardLength(digits) || /^0+$/.test(digits)) return false;

  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let digit = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
  }
  return sum % 10 === 0;
}

/** Diz quantos números faltam, para não parecer que a pessoa errou um dígito. */
function getCardNumberMessage(value: string): string {
  const { length } = onlyDigits(value);
  const brand = getCardBrand(value);
  const expected = getCardLength(value);
  const missing = expected - length;
  if (length > 0 && missing > 0) {
    const card = brand ? `O cartão ${brand.name}` : 'O cartão';
    return `${missing === 1 ? 'Falta 1 número' : `Faltam ${missing} números`}. ${card} tem ${expected}.`;
  }
  return 'Este número de cartão não é válido. Confira os dígitos.';
}

/** O cartão vale até o último dia do mês impresso nele. */
export function isCardExpired(month: string, year: string, now = new Date()): boolean {
  const firstDayAfter = new Date(Number(year), Number(month), 1);
  return now >= firstDayAfter;
}

interface Options {
  requirePrepayId: boolean;
  /** Na simulação valem CPF e cartão inventados: só a quantidade de dígitos é conferida. */
  allowFakeNumbers?: boolean;
  now?: Date;
}

/** Os campos estão na ordem da tela, para o foco ir ao primeiro com erro. */
export function validateCheckout(values: CheckoutValues, options: Options): FieldErrors {
  const errors: FieldErrors = {};
  const check = (field: FieldName, isValid: boolean, message: string) => {
    if (!isValid) errors[field] = message;
  };
  const filled = (field: FieldName) => values[field].trim() !== '';

  if (options.requirePrepayId) {
    check('prepayId', filled('prepayId'), 'Cole o prepay_id da ordem criada no sandbox.');
  }

  check('name', values.name.trim().split(/\s+/).length >= 2, 'Digite nome e sobrenome.');
  check(
    'email',
    /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim()),
    'Digite um e-mail completo, como nome@exemplo.com.',
  );
  if (options.allowFakeNumbers) {
    check('cpf', onlyDigits(values.cpf).length === 11, 'O CPF tem 11 números.');
  } else {
    check('cpf', isValidCpf(values.cpf), 'Este CPF não é válido. Confira os 11 números.');
  }
  check(
    'phone',
    [10, 11].includes(onlyDigits(values.phone).length),
    'Digite o telefone com DDD.',
  );

  check('cep', onlyDigits(values.cep).length === 8, 'O CEP tem 8 números.');
  check('street', filled('street'), 'Digite a rua.');
  check('number', filled('number'), 'Digite o número, ou S/N.');
  check('district', filled('district'), 'Digite o bairro.');
  check('city', filled('city'), 'Digite a cidade.');
  check('state', /^[A-Za-z]{2}$/.test(values.state), 'Use a sigla, como SP.');

  check(
    'cardNumber',
    options.allowFakeNumbers
      ? hasValidCardLength(values.cardNumber)
      : isValidCardNumber(values.cardNumber),
    getCardNumberMessage(values.cardNumber),
  );
  check('cardName', filled('cardName'), 'Digite o nome como está no cartão.');
  check('cardMonth', filled('cardMonth'), 'Escolha o mês.');
  check('cardYear', filled('cardYear'), 'Escolha o ano.');
  if (filled('cardMonth') && filled('cardYear')) {
    check(
      'cardMonth',
      !isCardExpired(values.cardMonth, values.cardYear, options.now),
      'Este cartão está vencido.',
    );
  }
  const cvvLength = getCvvLength(values.cardNumber);
  check(
    'cardCvv',
    onlyDigits(values.cardCvv).length === cvvLength,
    `O código tem ${cvvLength} números.`,
  );

  return errors;
}
