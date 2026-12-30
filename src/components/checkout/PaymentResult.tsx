import { useEffect, useRef } from 'react';
import type { PaymentOutcome, PaymentStatus } from '@/payments/types';
import { Button, ButtonLink } from '../ui/Button';

interface Content {
  tone: 'good' | 'wait' | 'bad';
  title: string;
  text: string;
  canRetry: boolean;
}

const content: Record<PaymentStatus, Content> = {
  approved: {
    tone: 'good',
    title: 'Pagamento aprovado',
    text: 'É aqui que o cliente vê a confirmação do pedido.',
    canRetry: false,
  },
  submitted: {
    tone: 'wait',
    title: 'Pagamento enviado',
    text: 'A Pagsmile recebeu o pagamento e ainda vai confirmar o resultado. Não pague de novo.',
    canRetry: false,
  },
  declined: {
    tone: 'bad',
    title: 'Pagamento recusado',
    text: 'O cartão não foi aceito. Confira os dados ou use outro cartão.',
    canRetry: true,
  },
  canceled: {
    tone: 'wait',
    title: 'Pagamento cancelado',
    text: 'Você cancelou antes do envio, então não houve cobrança.',
    canRetry: true,
  },
  error: {
    tone: 'bad',
    title: 'Não conseguimos iniciar o pagamento',
    text: 'Nada foi cobrado. Confira sua conexão e tente de novo.',
    canRetry: true,
  },
  unknown: {
    tone: 'wait',
    title: 'Ainda não sabemos o resultado',
    text: 'O pagamento foi enviado, mas a resposta não chegou. Confira a fatura do cartão antes de tentar de novo, para não pagar duas vezes.',
    canRetry: false,
  },
};

const tones = { good: 'bg-[#2b7a37]', wait: 'bg-ink', bad: 'bg-danger' };

interface Props {
  outcome: PaymentOutcome;
  isMock: boolean;
  onRetry: () => void;
}

export function PaymentResult({ outcome, isMock, onRetry }: Props) {
  const { tone, title, text, canRetry } = content[outcome.status];
  const heading = useRef<HTMLHeadingElement>(null);

  // Leva quem usa teclado ou leitor de tela direto ao resultado.
  useEffect(() => {
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, []);

  return (
    <section>
      <div className={`mb-7 h-3 rounded-b-md ${tones[tone]}`} />
      <h1 ref={heading} tabIndex={-1} className="display text-3xl outline-none lg:text-5xl">
        {isMock ? `Simulação: ${title.toLowerCase()}` : title}
      </h1>
      <div className="mt-5 grid max-w-[60ch] gap-3 text-lg wrap-anywhere">
        <p>{text}</p>
        {isMock && (
          <p>Este resultado foi escolhido na tela de teste. Nenhum pagamento aconteceu.</p>
        )}
        {!isMock && outcome.status === 'declined' && (
          <p>Para uma nova tentativa no sandbox, crie outro prepay_id.</p>
        )}
        {outcome.detail && <p className="text-base text-ink-soft">Detalhe: {outcome.detail}</p>}
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        {canRetry && <Button onClick={onRetry}>Tentar de novo</Button>}
        <ButtonLink href="/" variant={canRetry ? 'outline' : 'solid'}>
          Voltar para a loja
        </ButtonLink>
      </div>
    </section>
  );
}
