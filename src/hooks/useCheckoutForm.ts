import { useState, type ChangeEvent } from 'react';
import { getCvvLength, maskCardNumber } from '@/domain/cardBrand';
import {
  emptyCard,
  emptyValues,
  type CheckoutValues,
  type FieldErrors,
  type FieldName,
} from '@/domain/checkoutForm';
import {
  getMaskedCaret,
  maskCep,
  maskCpf,
  maskPhone,
  onlyDigits,
} from '@/domain/format';
import { validateCheckout } from '@/domain/validation';

const masks: Partial<Record<FieldName, (value: string) => string>> = {
  cpf: maskCpf,
  phone: maskPhone,
  cep: maskCep,
  cardNumber: maskCardNumber,
  state: (value) => value.toUpperCase().slice(0, 2),
};

/** Campos cujo erro depende de outro: o vencimento usa mês e ano, e o CVV usa a bandeira. */
const dependents: Partial<Record<FieldName, FieldName>> = {
  cardYear: 'cardMonth',
  cardNumber: 'cardCvv',
};

export function useCheckoutForm(isSandbox: boolean) {
  const options = { requirePrepayId: isSandbox, allowFakeNumbers: !isSandbox };
  const [values, setValues] = useState<CheckoutValues>(emptyValues);
  const [errors, setErrors] = useState<FieldErrors>({});

  /** Os campos e seus dependentes já preenchidos. */
  function withDependents(fields: FieldName[]): FieldName[] {
    return fields.flatMap((field) => {
      const dependent = dependents[field];
      return dependent && values[dependent].trim() ? [field, dependent] : [field];
    });
  }

  /** Troca valores e tira o erro dos campos que mudaram. */
  function update(changes: Partial<CheckoutValues>) {
    setValues((current) => ({ ...current, ...changes }));
    setErrors((current) => {
      const next = { ...current };
      for (const field of withDependents(Object.keys(changes) as FieldName[])) delete next[field];
      return next;
    });
  }

  /** Valida um campo ao sair dele, mas não cobra o que ainda está vazio. */
  function validateField(field: FieldName) {
    if (!values[field].trim()) return;
    const all = validateCheckout(values, options);
    const checked = withDependents([field]).map((name) => [name, all[name]]);
    setErrors((current) => ({ ...current, ...Object.fromEntries(checked) }));
  }

  /** Valida tudo e devolve o primeiro campo com erro. */
  function validateAll(): FieldName | undefined {
    const next = validateCheckout(values, options);
    setErrors(next);
    return (Object.keys(next) as FieldName[])[0];
  }

  /**
   * Aplica a máscara já no input. Se o React trocasse o valor depois, o cursor pularia
   * para o fim e o próximo número entraria no lugar errado.
   */
  function applyMask(input: HTMLInputElement | HTMLSelectElement, mask: (value: string) => string) {
    const masked = mask(input.value);
    if (input instanceof HTMLInputElement && input.value !== masked) {
      const caret = getMaskedCaret(mask, input.value, input.selectionStart ?? input.value.length);
      input.value = masked;
      input.setSelectionRange(caret, caret);
    }
    return masked;
  }

  /** Props que ligam um campo da tela ao formulário. */
  function bind(field: FieldName) {
    return {
      id: field,
      value: values[field],
      error: errors[field],
      onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const mask =
          field === 'cardCvv'
            ? (value: string) => onlyDigits(value).slice(0, getCvvLength(values.cardNumber))
            : masks[field];
        update({ [field]: mask ? applyMask(event.target, mask) : event.target.value });
      },
      onBlur: () => validateField(field),
    };
  }

  return { values, errors, bind, update, validateAll, clearCard: () => update(emptyCard) };
}

export type CheckoutForm = ReturnType<typeof useCheckoutForm>;
