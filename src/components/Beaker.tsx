import type { CSSProperties } from 'react';
import { Meniscus } from './ui/Meniscus';

interface Props {
  /** Partes de água para 1 de produto. */
  waterParts: number;
  tone: string;
}

/**
 * Percentual da cor pura na mistura. A escala é logarítmica porque a olho nu
 * 1:5 e 1:10 são bem diferentes, mas 1:100 e 1:105 são iguais.
 */
export function getTint(waterParts: number): number {
  return Math.round(88 - 34 * Math.log10(waterParts));
}

/** Decorativo: o texto ao lado diz a mesma coisa em números. */
export function Beaker({ waterParts, tone }: Props) {
  const style = {
    '--mix': `color-mix(in oklab, ${tone} ${getTint(waterParts)}%, var(--color-water))`,
  } as CSSProperties;

  return (
    <div
      aria-hidden="true"
      style={style}
      className="relative h-full min-h-72 overflow-hidden rounded-b-[2.5rem] border-4 border-t-0 border-ink bg-white"
    >
      <div className="absolute inset-x-0 bottom-0 h-[78%] bg-(--mix) text-(--mix) transition-colors duration-200">
        <Meniscus />
      </div>
      <div className="absolute right-0 bottom-0 flex h-[78%] flex-col justify-between pt-6 pb-14">
        {[0, 1, 2, 3, 4, 5, 6].map((mark) => (
          <span key={mark} className={`h-1 self-end bg-ink ${mark % 2 ? 'w-8' : 'w-16'}`} />
        ))}
      </div>
    </div>
  );
}
