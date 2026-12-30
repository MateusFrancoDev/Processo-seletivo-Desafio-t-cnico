import type { MetadataRoute } from 'next';
import { site } from '@/config/site';
import { products } from '@/domain/catalog';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ['/', ...products.map(({ slug }) => `/produtos/${slug}/`)];
  return paths.map((path) => ({ url: new URL(path, site.url).href }));
}
