import { useQueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { onlyDigits } from '@/domain/format';
import { fetchAddress, type Address } from '@/services/viacep';

export type LookupStatus = 'idle' | 'loading' | 'notFound' | 'failed';

/** Busca o endereço quando o CEP fica completo. O React Query cuida do cache e das novas tentativas. */
export function useCepLookup(onFound: (address: Address) => void) {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<LookupStatus>('idle');
  const latest = useRef('');

  async function search(value: string) {
    const cep = onlyDigits(value);
    latest.current = cep;
    if (cep.length !== 8) return setStatus('idle');

    setStatus('loading');
    try {
      const address = await queryClient.fetchQuery({
        queryKey: ['cep', cep],
        queryFn: ({ signal }) => fetchAddress(cep, signal),
        staleTime: Infinity,
        retry: 1,
        retryDelay: 500,
      });
      if (latest.current !== cep) return; // a pessoa já digitou outro CEP
      if (address) onFound(address);
      setStatus(address ? 'idle' : 'notFound');
    } catch {
      if (latest.current === cep) setStatus('failed');
    }
  }

  return { status, search };
}
