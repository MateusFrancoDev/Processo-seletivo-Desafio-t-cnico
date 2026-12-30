import { getTestValues } from '@/domain/checkoutForm';
import type { CheckoutForm } from '@/hooks/useCheckoutForm';
import type { MockScenario } from '@/payments/mockGateway';
import { Button } from '../ui/Button';
import { TextField } from '../ui/Field';

const scenarios: { id: MockScenario; label: string }[] = [
  { id: 'approved', label: 'Sucesso' },
  { id: 'submitted', label: 'Em análise' },
  { id: 'declined', label: 'Recusado' },
  { id: 'error', label: 'Falha ao conectar' },
  { id: 'unknown', label: 'Sem resposta' },
];

interface Props {
  mode: 'mock' | 'sandbox';
  form: CheckoutForm;
  /** Valor no formato da API, como 389.00. */
  orderAmount: string;
  scenario: MockScenario;
  onScenarioChange: (scenario: MockScenario) => void;
}

/** Tudo que só existe por ser um teste fica aqui, separado do checkout. */
export function TestPanel({ mode, form, orderAmount, scenario, onScenarioChange }: Props) {
  return (
    <aside
      aria-labelledby="test-title"
      className="grid gap-4 rounded-md border-2 border-dashed border-ink p-5"
    >
      <h2 id="test-title" className="text-lg font-bold">{mode === 'mock' ? 'Pagamento simulado' : 'Sandbox da Pagsmile'}</h2>

      {mode === 'mock' ? (
        <>
          <p>
            Nada é enviado à Pagsmile e nenhuma cobrança acontece. Escolha o resultado que quer ver.
            Para ver o cancelamento, clique em “Cancelar” logo depois de pagar.
          </p>
          <fieldset className="grid">
            <legend className="sr-only">Resultado da simulação</legend>
            {scenarios.map(({ id, label }) => (
              <label key={id} className="flex min-h-10 items-center gap-2.5">
                <input
                  type="radio"
                  name="scenario"
                  className="size-5 accent-ink"
                  checked={scenario === id}
                  onChange={() => onScenarioChange(id)}
                />
                {label}
              </label>
            ))}
          </fieldset>
        </>
      ) : (
        <TextField
          label="prepay_id da ordem"
          autoComplete="off"
          spellCheck={false}
          hint={`Crie a ordem fora do navegador com order_amount ${orderAmount}. O README mostra como. Cada prepay_id vale para um pagamento.`}
          {...form.bind('prepayId')}
        />
      )}

      <Button variant="outline" onClick={() => form.update(getTestValues())}>
        Preencher com dados de teste
      </Button>
    </aside>
  );
}
