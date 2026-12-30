import { useCepLookup, type LookupStatus } from '@/hooks/useCepLookup';
import type { CheckoutForm } from '@/hooks/useCheckoutForm';
import { TextField } from '../ui/Field';
import { FormSection } from './FormSection';

const lookupMessages: Record<LookupStatus, string> = {
  idle: 'Buscamos o endereço por ele.',
  loading: 'Buscando endereço…',
  notFound: 'Não achamos este CEP. Confira os números ou preencha o endereço.',
  failed: 'A busca de CEP está fora do ar. Preencha o endereço.',
};

export function CustomerFields({ form }: { form: CheckoutForm }) {
  const { bind, update } = form;
  const lookup = useCepLookup(update);
  const cep = bind('cep');

  return (
    <>
      <FormSection id="customer-title" title="Quem compra">
        <TextField
          className="col-span-6"
          label="Nome completo"
          autoComplete="name"
          {...bind('name')}
        />
        <TextField
          className="col-span-6"
          label="E-mail"
          type="email"
          autoComplete="email"
          {...bind('email')}
        />
        <TextField className="col-span-3" label="CPF" inputMode="numeric" {...bind('cpf')} />
        <TextField
          className="col-span-3"
          label="Telefone"
          type="tel"
          autoComplete="tel-national"
          {...bind('phone')}
        />
      </FormSection>

      <FormSection id="address-title" title="Onde entregar">
        <TextField
          className="col-span-6 sm:col-span-3"
          label="CEP"
          inputMode="numeric"
          autoComplete="postal-code"
          hint={<span role="status">{lookupMessages[lookup.status]}</span>}
          {...cep}
          onChange={(event) => {
            cep.onChange(event);
            void lookup.search(event.target.value);
          }}
        />
        <TextField
          className="col-span-6"
          label="Rua"
          autoComplete="address-line1"
          {...bind('street')}
        />
        <TextField className="col-span-3" label="Número" {...bind('number')} />
        <TextField
          className="col-span-3"
          label="Complemento"
          hint="Opcional"
          autoComplete="address-line2"
          {...bind('complement')}
        />
        <TextField
          className="col-span-6"
          label="Bairro"
          autoComplete="address-level3"
          {...bind('district')}
        />
        <TextField
          className="col-span-4"
          label="Cidade"
          autoComplete="address-level2"
          {...bind('city')}
        />
        <TextField
          className="col-span-2"
          label="UF"
          autoComplete="address-level1"
          {...bind('state')}
        />
      </FormSection>
    </>
  );
}
