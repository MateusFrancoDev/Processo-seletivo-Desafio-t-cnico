export interface CheckoutValues {
  name: string;
  email: string;
  cpf: string;
  phone: string;
  cep: string;
  street: string;
  number: string;
  complement: string;
  district: string;
  city: string;
  state: string;
  cardNumber: string;
  cardName: string;
  cardMonth: string;
  cardYear: string;
  cardCvv: string;
  /** Só existe no modo sandbox: ordem criada fora do navegador. */
  prepayId: string;
}

export type FieldName = keyof CheckoutValues;
export type FieldErrors = Partial<Record<FieldName, string>>;

export const emptyCard = {
  cardNumber: '',
  cardName: '',
  cardMonth: '',
  cardYear: '',
  cardCvv: '',
};

export const emptyValues: CheckoutValues = {
  name: '',
  email: '',
  cpf: '',
  phone: '',
  cep: '',
  street: '',
  number: '',
  complement: '',
  district: '',
  city: '',
  state: '',
  ...emptyCard,
  prepayId: '',
};

/** Cartão e CPF publicados pela Pagsmile para o sandbox do Brasil. */
export function getTestValues(now = new Date()): Omit<CheckoutValues, 'prepayId'> {
  return {
    name: 'Test User Name',
    email: 'teste@example.com',
    cpf: '110.323.418-82',
    phone: '(11) 99999-0000',
    cep: '01310-100',
    street: 'Avenida Paulista',
    number: '1000',
    complement: '',
    district: 'Bela Vista',
    city: 'São Paulo',
    state: 'SP',
    cardNumber: '4000 0000 0000 0002',
    cardName: 'APRO',
    cardMonth: '12',
    cardYear: String(now.getFullYear()),
    cardCvv: '123',
  };
}
