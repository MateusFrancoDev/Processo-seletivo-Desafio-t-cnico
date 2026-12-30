import type { CardBrand, CardBrandId } from '@/domain/cardBrand';

const styles: Record<Exclude<CardBrandId, 'mastercard'>, { text: string; className: string }> = {
  visa: { text: 'VISA', className: 'bg-[#1a1f71] italic' },
  elo: { text: 'elo', className: 'bg-black' },
  amex: { text: 'AMEX', className: 'bg-[#016fd0]' },
  hipercard: { text: 'Hiper', className: 'bg-[#b3131b] italic' },
  diners: { text: 'Diners', className: 'bg-[#004a97]' },
  discover: { text: 'Discover', className: 'bg-[#4d4d4d]' },
  jcb: { text: 'JCB', className: 'bg-[#0b4ea2]' },
};

export function CardBrandBadge({ brand }: { brand: CardBrand }) {
  if (brand.id === 'mastercard') {
    return (
      <svg role="img" aria-label={brand.name} viewBox="0 0 56 32" className="h-8 w-14">
        <rect width="56" height="32" rx="4" fill="#10222b" />
        <circle cx="22" cy="16" r="10" fill="#eb001b" />
        <circle cx="34" cy="16" r="10" fill="#f79e1b" />
        <path d="M28 8a10 10 0 0 1 0 16 10 10 0 0 1 0-16" fill="#ff5f00" />
      </svg>
    );
  }
  const { text, className } = styles[brand.id];
  return (
    <span
      role="img"
      aria-label={brand.name}
      className={`grid h-8 w-14 place-items-center rounded text-xs font-bold text-white ${className}`}
    >
      {text}
    </span>
  );
}
