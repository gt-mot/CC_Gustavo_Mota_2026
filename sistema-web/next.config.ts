import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Só no "npm run dev": libera a atualização automática da tela (HMR) quando o
  // navegador chega pelo IP da outra placa de rede deste PC (ex.: VPN), e não só por localhost.
  allowedDevOrigins: ["26.28.33.178"],
};

export default nextConfig;
