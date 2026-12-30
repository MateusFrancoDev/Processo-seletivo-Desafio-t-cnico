import { onlyDigits } from '@/domain/format';

export interface Address {
  street: string;
  district: string;
  city: string;
  state: string;
}

/** Devolve null quando o CEP não existe. Rejeita se o serviço falhar. */
export async function fetchAddress(cep: string, signal?: AbortSignal): Promise<Address | null> {
  const response = await fetch(`https://viacep.com.br/ws/${onlyDigits(cep)}/json/`, { signal });
  if (!response.ok) throw new Error(`ViaCEP respondeu ${response.status}`);

  const data = await response.json();
  if (data.erro) return null;
  return {
    street: data.logradouro ?? '',
    district: data.bairro ?? '',
    city: data.localidade ?? '',
    state: data.uf ?? '',
  };
}
