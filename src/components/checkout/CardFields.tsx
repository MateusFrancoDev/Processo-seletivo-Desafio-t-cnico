import { getCardBrand } from '@/domain/cardBrand';
import type { CheckoutForm } from '@/hooks/useCheckoutForm';
import { SelectField, TextField } from '../ui/Field';
import { CardBrandBadge } from './CardBrandBadge';
import { FormSection } from './FormSection';

const months = Array.from({ length: 12 }, (_, index) => String(index + 1).padStart(2, '0'));

/** Os IDs destes campos são lidos pelo SDK (veja CARD_FIELD_IDS em payments/types.ts). */
export function CardFields({ form }: { form: CheckoutForm }) {
  const { bind, values } = form;
  const brand = getCardBrand(values.cardNumber);
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 15 }, (_, index) => String(currentYear + index));

  return (
    <FormSection id="card-title" title="Cartão de crédito">
      <TextField
        className="col-span-6"
        label="Número do cartão"
        inputMode="numeric"
        autoComplete="cc-number"
        trailing={<span aria-live="polite">{brand && <CardBrandBadge brand={brand} />}</span>}
        {...bind('cardNumber')}
      />
      <TextField
        className="col-span-6"
        label="Nome no cartão"
        autoComplete="cc-name"
        {...bind('cardName')}
      />
      <SelectField
        className="col-span-2"
        label="Mês"
        autoComplete="cc-exp-month"
        {...bind('cardMonth')}
      >
        <option value="">Mês</option>
        {months.map((month) => (
          <option key={month}>{month}</option>
        ))}
      </SelectField>
      <SelectField
        className="col-span-2"
        label="Ano"
        autoComplete="cc-exp-year"
        {...bind('cardYear')}
      >
        <option value="">Ano</option>
        {years.map((year) => (
          <option key={year}>{year}</option>
        ))}
      </SelectField>
      <TextField
        className="col-span-2"
        label="CVV"
        inputMode="numeric"
        autoComplete="cc-csc"
        {...bind('cardCvv')}
      />
    </FormSection>
  );
}
