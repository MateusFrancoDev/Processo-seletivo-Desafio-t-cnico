import type { ReactNode } from 'react';

export function FormSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="display mb-5 text-2xl">
        {title}
      </h2>
      <div className="grid grid-cols-6 gap-x-3 gap-y-4">{children}</div>
    </section>
  );
}
