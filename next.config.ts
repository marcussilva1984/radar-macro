import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Voltar a uma aba vista há menos de 1 min abre na hora, sem refazer a página no servidor.
    staleTimes: { dynamic: 60 },
  },
};

export default nextConfig;
