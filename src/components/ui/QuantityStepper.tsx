import { MAX_QUANTITY } from '@/domain/cart';

interface Props {
  /** Do que é a quantidade, para leitores de tela. */
  label: string;
  value: number;
  onChange: (value: number) => void;
}

const button = 'size-11 text-xl disabled:cursor-not-allowed disabled:opacity-40';

export function QuantityStepper({ label, value, onChange }: Props) {
  return (
    <div
      role="group"
      aria-label={`Quantidade de ${label}`}
      className="inline-flex items-center rounded-md border border-line"
    >
      <button
        type="button"
        className={button}
        aria-label="Diminuir"
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
      >
        −
      </button>
      <output aria-live="polite" className="min-w-[2ch] text-center font-semibold tabular-nums">
        {value}
      </output>
      <button
        type="button"
        className={button}
        aria-label="Aumentar"
        disabled={value >= MAX_QUANTITY}
        onClick={() => onChange(value + 1)}
      >
        +
      </button>
    </div>
  );
}
