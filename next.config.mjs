/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  poweredByHeader: false,
  agentRules: false,
  async redirects() {
    return [{ source: "/yolculuk", destination: "/rides", permanent: true }];
  },
  webpack: (config) => {
    // Optional Node dependencies used by Solana wallet adapters.
    config.externals.push("pino-pretty", "lokijs", "encoding");
    return config;
  },
};

export default nextConfig;
