import type { ReactNode } from 'react';
import { Header } from '@/components/Header';

export default function StoreLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a
        href="#conteudo"
        className="sr-only z-20 rounded-md bg-ink px-4 py-3 text-white focus:not-sr-only focus:absolute focus:top-3 focus:left-3"
      >
        Pular para o conteúdo
      </a>
      <Header />
      <main id="conteudo">{children}</main>
      <footer className="bg-ink px-5 py-6 text-[0.9375rem] text-white lg:px-10">
        Loja fictícia, feita para um desafio técnico. As fórmulas não existem e nada aqui está à
        venda.
      </footer>
    </>
  );
}
