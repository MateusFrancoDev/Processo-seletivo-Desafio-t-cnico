import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react';

interface BaseProps {
  id: string;
  label: string;
  error?: string;
  hint?: ReactNode;
  /** Classes da coluna na grade do formulário. */
  className?: string;
}

const control =
  'h-12 w-full rounded-md border border-line bg-white px-3.5 text-base disabled:bg-glass disabled:opacity-100 aria-invalid:border-danger aria-invalid:ring-1 aria-invalid:ring-danger';

function getAriaProps({ id, error, hint }: BaseProps) {
  const describedBy = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(' ');
  return {
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy || undefined,
  };
}

function Wrapper({ id, label, error, hint, className, children }: BaseProps & { children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block font-semibold">
        {label}
      </label>
      {children}
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-[0.9375rem] leading-snug text-ink-soft">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-[0.9375rem] leading-snug font-semibold text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

type TextFieldProps = BaseProps & Omit<InputHTMLAttributes<HTMLInputElement>, 'id'>;

export function TextField({ id, label, error, hint, className, ...input }: TextFieldProps) {
  const field = { id, label, error, hint, className };
  return (
    <Wrapper {...field}>
      <input id={id} className={control} {...getAriaProps(field)} {...input} />
    </Wrapper>
  );
}

type SelectFieldProps = BaseProps & Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id'>;

export function SelectField({ id, label, error, hint, className, ...select }: SelectFieldProps) {
  const field = { id, label, error, hint, className };
  return (
    <Wrapper {...field}>
      <select id={id} className={control} {...getAriaProps(field)} {...select} />
    </Wrapper>
  );
}
