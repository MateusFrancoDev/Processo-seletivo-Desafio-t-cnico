import { useState, type ChangeEvent } from 'react';
import {
  emptyCard,
  emptyValues,
  type CheckoutValues,
  type FieldErrors,
  type FieldName,
} from '@/domain/checkoutForm';
import {
  getMaskedCaret,
  maskCardNumber,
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
  cardCvv: (value) => onlyDigits(value).slice(0, 4),
  state: (value) => value.toUpperCase().slice(0, 2),
};

export function useCheckoutForm(isSandbox: boolean) {
  const options = { requirePrepayId: isSandbox, allowFakeCard: !isSandbox };
  const [values, setValues] = useState<CheckoutValues>(emptyValues);
  const [errors, setErrors] = useState<FieldErrors>({});

  /** Troca valores e tira o erro dos campos que mudaram. */
  function update(changes: Partial<CheckoutValues>) {
    setValues((current) => ({ ...current, ...changes }));
    setErrors((current) => {
      const next = { ...current };
      for (const field of Object.keys(changes) as FieldName[]) delete next[field];
      return next;
    });
  }

  /** Valida um campo ao sair dele, mas não cobra o que ainda está vazio. */
  function validateField(field: FieldName) {
    if (!values[field].trim()) return;
    const error = validateCheckout(values, options)[field];
    setErrors((current) => ({ ...current, [field]: error }));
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
        const mask = masks[field];
        update({ [field]: mask ? applyMask(event.target, mask) : event.target.value });
      },
      onBlur: () => validateField(field),
    };
  }

  return { values, errors, bind, update, validateAll, clearCard: () => update(emptyCard) };
}

export type CheckoutForm = ReturnType<typeof useCheckoutForm>;
