import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { CSSProperties } from 'react';
import { ProductConfigurator } from '@/components/ProductConfigurator';
import { site } from '@/config/site';
import { getProduct, products, type Product } from '@/domain/catalog';

interface Props {
  params: Promise<{ slug: string }>;
}

// Uma página estática por produto. Outros endereços dão 404.
export const dynamicParams = false;
export function generateStaticParams() {
  return products.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = getProduct((await params).slug);
  if (!product) return {};
  const url = `/produtos/${product.slug}/`;
  return {
    title: product.name,
    description: product.summary,
    alternates: { canonical: url },
    openGraph: { title: product.name, description: product.summary, url },
  };
}

/** Dados estruturados que os buscadores usam para mostrar preço e produto. */
function getJsonLd(product: Product): string {
  const prices = product.packages.map(({ priceInCents }) => priceInCents / 100);
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.summary,
    brand: { '@type': 'Brand', name: site.name },
    offers: {
      '@type': 'AggregateOffer',
      priceCurrency: 'BRL',
      lowPrice: Math.min(...prices),
      highPrice: Math.max(...prices),
      offerCount: prices.length,
    },
  }).replace(/</g, '\\u003c');
}

export default async function ProductPage({ params }: Props) {
  const product = getProduct((await params).slug);
  if (!product) notFound();

  return (
    <article
      style={{ '--tone': product.tone } as CSSProperties}
      className="mx-auto max-w-384 px-5 pt-4 pb-16 lg:px-10"
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: getJsonLd(product) }} />

      <div className="mb-9 max-w-3xl">
        <h1 className="display text-4xl lg:text-6xl">{product.name}</h1>
        <p className="mt-4 text-lg">
          <strong className="text-(--tone)">pH {product.ph}.</strong> {product.description}
        </p>
      </div>

      <ProductConfigurator product={product} />

      <div className="mt-14 grid gap-10 md:grid-cols-2 lg:gap-14">
        <section>
          <h2 className="display text-2xl">Onde usar</h2>
          <ul className="mt-4 grid list-disc gap-2 pl-5">
            {product.uses.map((use) => (
              <li key={use}>{use}</li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="display text-2xl">Segurança</h2>
          <ul className="mt-4 grid list-disc gap-2 pl-5">
            {product.safety.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </section>
      </div>
    </article>
  );
}
