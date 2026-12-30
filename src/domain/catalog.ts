export type Reaction = 'acid' | 'neutral' | 'alkaline';

export interface Product {
  slug: string;
  name: string;
  /** Uma linha, usada no catálogo e na descrição para buscadores. */
  summary: string;
  description: string;
  ph: number;
  reaction: Reaction;
  /** Cor do indicador universal para o pH do produto. */
  tone: string;
  /** Partes de água para 1 parte de produto. */
  dilution: { min: number; max: number; step: number; recommended: number };
  uses: string[];
  safety: string[];
  packages: ProductPackage[];
}

export interface ProductPackage {
  liters: number;
  priceInCents: number;
}

export const products: Product[] = [
  {
    slug: 'desincrustante-acido',
    name: 'Desincrustante ácido',
    summary: 'Tira crosta de calcário, ferrugem e resto de cimento de pisos e tubulações.',
    description:
      'Dissolve a crosta mineral que o detergente comum não remove. Indicado para pós-obra, trocadores de calor e pisos cerâmicos.',
    ph: 2,
    reaction: 'acid',
    tone: '#cc2a26',
    dilution: { min: 3, max: 20, step: 1, recommended: 10 },
    uses: ['Limpeza de pós-obra', 'Trocadores de calor e tubulações', 'Pisos cerâmicos com calcário'],
    safety: [
      'Corrosivo. Use luvas, óculos e avental.',
      'Ponha a água primeiro e o produto depois, nunca o contrário.',
      'Nunca misture com cloro ou água sanitária: a mistura solta gás tóxico.',
      'Não use em mármore, granito polido ou alumínio.',
    ],
    packages: [
      { liters: 5, priceInCents: 8900 },
      { liters: 20, priceInCents: 29800 },
      { liters: 200, priceInCents: 248000 },
    ],
  },
  {
    slug: 'detergente-neutro',
    name: 'Detergente neutro',
    summary: 'Limpeza diária de pisos, bancadas e equipamentos, sem atacar a superfície.',
    description:
      'Para a rotina de limpeza em superfícies que não aceitam ácido nem álcali. Faz pouca espuma e serve para lavadoras automáticas de piso.',
    ph: 7,
    reaction: 'neutral',
    tone: '#2b7a37',
    dilution: { min: 20, max: 100, step: 5, recommended: 50 },
    uses: ['Pisos e bancadas', 'Lavadoras automáticas de piso', 'Equipamentos e carenagens'],
    safety: ['Evite contato com os olhos.', 'Use luvas se for manusear por muito tempo.'],
    packages: [
      { liters: 5, priceInCents: 4200 },
      { liters: 20, priceInCents: 13900 },
      { liters: 200, priceInCents: 115000 },
    ],
  },
  {
    slug: 'shampoo-automotivo',
    name: 'Shampoo automotivo',
    summary: 'Lava carros, caminhões e frotas com espuma alta e enxágue rápido.',
    description:
      'Solta a sujeira de estrada sem tirar a cera. Funciona em canhão de espuma, balde ou lavagem automática.',
    ph: 9,
    reaction: 'alkaline',
    tone: '#1b679f',
    dilution: { min: 50, max: 200, step: 10, recommended: 100 },
    uses: ['Frotas e transportadoras', 'Lava-rápidos', 'Canhão de espuma'],
    safety: ['Evite contato com os olhos.', 'Não deixe secar sobre a pintura.'],
    packages: [
      { liters: 5, priceInCents: 6400 },
      { liters: 20, priceInCents: 21500 },
      { liters: 200, priceInCents: 179000 },
    ],
  },
  {
    slug: 'desengraxante-alcalino',
    name: 'Desengraxante alcalino',
    summary: 'Remove óleo e graxa pesada de pisos de oficina, peças e motores.',
    description:
      'Quebra a graxa mineral e vegetal para ela sair com água. Feito para oficinas, usinagem e cozinhas industriais.',
    ph: 12,
    reaction: 'alkaline',
    tone: '#5a2a8c',
    dilution: { min: 5, max: 50, step: 5, recommended: 20 },
    uses: ['Pisos de oficina', 'Peças e motores', 'Coifas e cozinhas industriais'],
    safety: [
      'Irrita a pele e os olhos. Use luvas e óculos.',
      'Não use em alumínio sem testar antes.',
      'Não misture com produtos ácidos.',
    ],
    packages: [
      { liters: 5, priceInCents: 7600 },
      { liters: 20, priceInCents: 25400 },
      { liters: 200, priceInCents: 212000 },
    ],
  },
];

export function getProduct(slug: string): Product | undefined {
  return products.find((product) => product.slug === slug);
}

/** Diluição 1:10 é 1 litro de produto para 10 de água, então rende 11 litros. */
export function getYieldInLiters(productLiters: number, waterParts: number): number {
  return productLiters * (1 + waterParts);
}
