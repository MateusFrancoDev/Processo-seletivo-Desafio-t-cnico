import Link from 'next/link';
import type { ButtonHTMLAttributes, ComponentProps } from 'react';

const base =
  'inline-flex min-h-13 items-center justify-center gap-2.5 rounded-md border-2 border-ink px-6 py-3 text-center font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60';

const variants = {
  solid: 'bg-ink text-white enabled:hover:bg-ink/85 [a&]:hover:bg-ink/85',
  outline: 'bg-transparent text-ink enabled:hover:bg-ink/8 [a&]:hover:bg-ink/8',
};

interface StyleProps {
  variant?: keyof typeof variants;
}

export function Button({
  variant = 'solid',
  className = '',
  type = 'button',
  ...props
}: StyleProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={type} className={`${base} ${variants[variant]} ${className}`} {...props} />;
}

export function ButtonLink({
  variant = 'solid',
  className = '',
  ...props
}: StyleProps & ComponentProps<typeof Link>) {
  return <Link className={`${base} ${variants[variant]} ${className}`} {...props} />;
}
