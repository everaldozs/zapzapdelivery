import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Alterar diretório de build para evitar conflitos com .next bloqueado
  distDir: process.env.NODE_ENV === "development" ? ".next-dev" : ".next",
  // Habilitar o tracing em produção para Vercel, desabilitar em dev no Windows
  outputFileTracing: process.env.NODE_ENV === "production",
  // Ignorar erros do ESLint durante o build para não bloquear o deploy
  eslint: {
    ignoreDuringBuilds: true,
  },
  /* config options here */
};

export default nextConfig;
