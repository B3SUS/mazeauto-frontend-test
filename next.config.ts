import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  eslint: {
    ignoreDuringBuilds: true, // игнорировать ESLint ошибки при сборке
  },
};

export default nextConfig;
