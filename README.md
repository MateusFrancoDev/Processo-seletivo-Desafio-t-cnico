# Menisco Química

Loja de produtos químicos concentrados para limpeza industrial, com checkout de cartão pela **Pagsmile** em ambiente de testes. Projeto feito para o desafio Front-end Júnior. A marca e as fórmulas são fictícias.

**Site publicado:** https://processo-seletivo-desafio-t-cnico.vercel.app/

O objetivo é mostrar a experiência completa no navegador: escolher o produto pelo pH, calcular a diluição, montar o carrinho, pagar e entender o que aconteceu com o pagamento. Não há back-end.

![Página inicial, com os produtos como colunas de líquido na cor do pH](docs/loja.png)

![Página do produto, com a calculadora de diluição](docs/produto.png)

O nome vem do menisco, a curva que o líquido faz na parede do vidro. As cores são as do indicador universal de pH.

## O que a loja faz

- **Catálogo por pH**, do ácido ao alcalino.
- **Calculadora de diluição:** mostra quantos litros prontos a embalagem rende e quanto custa cada litro.
- **Carrinho** que continua salvo ao recarregar a página.
- **Aviso de segurança** quando ácido e alcalino estão no mesmo pedido.
- **Checkout** com busca de endereço pelo CEP, pagamento por cartão e identificação da bandeira.

## Como rodar

Precisa do Node 22 ou mais novo.

```bash
npm install
npm run dev
```

Abra http://localhost:3000. Sem nenhuma configuração, o projeto roda no **modo simulado**.

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm test` | Testes automatizados |
| `npm run lint` | ESLint |
| `npm run typecheck` | Confere os tipos |
| `npm run build` | Gera o site estático na pasta `out` |
| `npm run preview` | Serve a pasta `out` |

## Dois modos de pagamento

| | `mock` (padrão) | `sandbox` |
| --- | --- | --- |
| Chama a Pagsmile | Não | Sim, pelo SDK JavaScript oficial |
| Precisa de conta | Não | Sim |
| CPF e número do cartão | Qualquer um com a quantidade certa de dígitos | Precisam ser válidos |
| Resultado | Você escolhe na tela | O que a Pagsmile devolver |
| Mostra "aprovado" | Só como "Simulação: pagamento aprovado" | Nunca (explicado abaixo) |

O modo é escolhido no `.env`. Se o sandbox estiver mal configurado, o build falha com a mensagem do que corrigir, em vez de cair no mock em silêncio.

### Variáveis de ambiente

Copie `.env.example` para `.env` e reinicie o servidor.

| Variável | Valor |
| --- | --- |
| `NEXT_PUBLIC_PAYMENT_MODE` | `mock` ou `sandbox` |
| `NEXT_PUBLIC_PAGSMILE_APP_ID` | ID do app no painel da Pagsmile |
| `NEXT_PUBLIC_PAGSMILE_PUBLIC_KEY` | Chave pública, começa com `Pagsmile_pk_` |
| `NEXT_PUBLIC_SITE_URL` | Endereço do site publicado, usado no sitemap e nos links canônicos |

A `security_key` nunca entra nesse arquivo: tudo que começa com `NEXT_PUBLIC_` vai para o código do site. O build é interrompido se receber uma chave `_sk_`.

## Integração com a Pagsmile

**Recurso usado:** [Pagsmile JavaScript](https://docs.pagsmile.com/reference/payin/tools/pagsmile-javascript), com `env: "sandbox"` e `region_code: "BRA"`.

**Por que Pagsmile:** ela tem um SDK de navegador com chave pública. A documentação da Juntos Se Faz que consultei mostra autenticação por Bearer token e não cita SDK nem chave pública. Esse token não poderia ficar no front-end.

### Fluxo

1. A ordem é criada com a `security_key` e devolve um `prepay_id`. **Este passo é server-side.**
2. O checkout valida os campos.
3. O SDK é baixado de `res.pagsmile.com` e iniciado com `setPublishableKey`.
4. `createOrder` lê os dados do cartão direto dos campos e envia à Pagsmile.
5. A tela mostra o retorno.

### Limitações de não ter back-end

**Criar a ordem.** O `POST /trade/create` exige a `security_key`. No navegador, qualquer visitante poderia copiá-la. Por isso o modo sandbox tem um campo para colar um `prepay_id` criado fora da aplicação.

**Confirmar o pagamento.** O `status: "success"` do SDK diz que a Pagsmile recebeu o pagamento. O resultado final vem de `/trade/query`, que também é server-side. Por isso o sandbox mostra "Pagamento enviado", e não "aprovado".

Em produção, um servidor criaria a ordem com o preço vindo do banco, consultaria o resultado e receberia a notificação da Pagsmile.

### Testar no sandbox

1. Configure o `.env` com `NEXT_PUBLIC_PAYMENT_MODE=sandbox` e as duas chaves públicas.
2. No checkout, veja o valor de `order_amount` no quadro "Sandbox da Pagsmile".
3. Crie a ordem no terminal (Linux, macOS ou Git Bash), trocando as credenciais e o `order_amount`:

```bash
APP_ID="seu_app_id"
SECURITY_KEY="sua_security_key"

curl -X POST https://gateway-test.pagsmile.com/trade/create \
  -u "$APP_ID:$SECURITY_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "app_id": "'"$APP_ID"'",
    "out_trade_no": "menisco-'"$(date +%s)"'",
    "timestamp": "'"$(date '+%Y-%m-%d %H:%M:%S')"'",
    "notify_url": "https://example.com/notify",
    "method": "CreditCard",
    "trade_type": "API",
    "version": "2.0",
    "order_currency": "BRL",
    "order_amount": "278.00",
    "subject": "Pedido Menisco",
    "buyer_id": "teste-1",
    "customer": {
      "name": "Test User Name",
      "email": "teste@example.com",
      "phone": "11999990000",
      "identify": { "type": "CPF", "number": "11032341882" }
    },
    "address": { "zip_code": "01310100" }
  }'
```

4. Cole o `prepay_id` da resposta no checkout, clique em "Preencher com dados de teste" e pague. Cada `prepay_id` vale para um pagamento.

O cartão e o CPF de teste são os [publicados pela Pagsmile](https://docs.pagsmile.com/reference/payin/data/data-for-test-sandbox).

### Estados da interface

| Estado | Quando acontece |
| --- | --- |
| Conectando | Baixando e iniciando o SDK. Dá para cancelar |
| Processando | Pagamento enviado. Não dá mais para cancelar |
| Aprovado | Só na simulação |
| Enviado | A Pagsmile recebeu e vai confirmar |
| Recusado | A Pagsmile ou a validação do SDK recusou |
| Cancelado | A pessoa desistiu antes do envio |
| Falha ao iniciar | Nada foi enviado, é seguro tentar de novo |
| Sem resposta | Falhou depois do envio. Não oferece nova tentativa, para evitar cobrança dupla |

## Tecnologias e arquitetura

| Tecnologia | Para quê |
| --- | --- |
| Next.js (App Router) e TypeScript | Páginas estáticas, rotas e metadados |
| Tailwind CSS | Estilo, começando pelo celular |
| Zustand | Carrinho, compartilhado entre as páginas e salvo no navegador |
| React Query | Cache e nova tentativa na busca de CEP |
| Vitest e Testing Library | Testes |

```
src/
  app/         rotas, metadados, sitemap e robots
  components/  telas; ui/ tem as peças reutilizáveis e checkout/ o pagamento
  domain/      catálogo, carrinho, máscaras e validação, sem React
  store/       carrinho em Zustand
  payments/    contrato PaymentGateway, SDK da Pagsmile e mock
  services/    ViaCEP
  hooks/       formulário, pagamento e busca de CEP
  config/      variáveis de ambiente e dados do site
```

**Next.js sem servidor.** O `output: 'export'` gera só HTML, CSS e JavaScript. Não há rotas de API nem Server Actions, como o desafio pede.

**Um contrato para dois gateways.** A Pagsmile e o mock seguem `PaymentGateway`, em `payments/types.ts`. A tela não sabe com qual está falando, então o mock exercita os mesmos estados da integração real.

**O carrinho não guarda preço.** Ele salva produto, embalagem e quantidade. O preço vem sempre do catálogo, então alterar o `localStorage` não muda o valor na tela. Em produção, quem define o valor cobrado é o servidor, ao criar a ordem.

**Estado global só onde precisa.** O formulário fica no próprio checkout. Dados pessoais e de cartão nunca vão para o Zustand.

## Segurança

- Só a chave pública chega ao navegador, e o ambiente está fixo em sandbox.
- Os dados do cartão não são salvos nem registrados, e os campos são limpos depois de cada tentativa. O SDK lê os valores da própria página, então esses dados passam pelo DOM.
- O SDK só é baixado quando a pessoa vai pagar.
- O arquivo do SDK não tem versão na URL, então fixar um hash (SRI) quebraria o checkout a cada atualização deles.
- `vercel.json` impede que a página seja aberta dentro de outro site. Não há `script-src` restrito porque o SDK carrega scripts de outros domínios, dependendo do processador do cartão.

## Acessibilidade, SEO e desempenho

Rótulos em todos os campos, erros ligados ao campo, foco no primeiro erro e no título do resultado, avisos de carregamento para leitores de tela, uso completo por teclado e respeito a `prefers-reduced-motion`.

Cada produto tem título, descrição, link canônico e dados estruturados (`schema.org/Product`). Carrinho e checkout ficam fora dos buscadores.

Lighthouse no build local, simulando celular:

| Página | Desempenho | Acessibilidade | Boas práticas | SEO | LCP | CLS |
| --- | --- | --- | --- | --- | --- | --- |
| Início | 99 | 100 | 100 | 100 | 0,9 s | 0 |
| Produto | 100 | 100 | 100 | 100 | 0,9 s | 0 |

## Testes

`npm test` cobre catálogo, carrinho, diluição, máscaras, validação, configuração, os dois gateways e o fluxo do checkout. Os testes da Pagsmile usam um SDK falso e não acessam a rede.

## Itens que não se aplicam

O enunciado também cita banco de dados, Swagger e API hospedada. Como o desafio proíbe back-end próprio, este projeto não tem nenhum deles.

## Uso de inteligência artificial

**Ferramenta:** Claude (Anthropic).

**Onde foi usada:** leitura da documentação das gateways, arquitetura, código da aplicação, interface, textos, testes e este README.

**Como foi validado durante o desenvolvimento:** checagem de tipos, ESLint, testes automatizados e conferência visual em desktop (1366 px) e celular (360 px), além do Lighthouse. O modo sandbox foi exercitado no navegador com um SDK falso.

**Revisão do candidato:** _preencher antes da entrega: o que revisei, o que mudei e o resultado do teste com a conta de sandbox._
