import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Alterar diretório de build para evitar conflitos com .next bloqueado
  distDir: ".next-dev",
  // Desabilitar geração de trace para evitar erro de permissão no Windows
  outputFileTracing: false,
  /* config options here */
};

export default nextConfig;
