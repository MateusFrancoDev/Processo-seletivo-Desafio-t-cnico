import type { NextConfig } from 'next';

const config: NextConfig = {
  // Gera só arquivos estáticos em /out: sem servidor, sem rotas de API.
  output: 'export',
  trailingSlash: true,
};

export default config;
