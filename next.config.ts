import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n.ts");

const nextConfig: NextConfig = {
  distDir: process.env.NODE_ENV === 'development' ? '.next-dev' : '.next',
  agentRules: false,
  experimental: {agentUpgrade: false},
  serverExternalPackages: ['pdfkit'],
  outputFileTracingIncludes: {
    '/cv/*': ['./public/uploads/*', './public/profile.webp'],
    '/api/admin/preview': ['./public/uploads/*', './public/profile.webp'],
  },
  async redirects() {
    return [
      {source:'/Andriu-Dex-CV-es.pdf', destination:'/cv/es', permanent:false},
      {source:'/Andriu-Dex-CV-en.pdf', destination:'/cv/en', permanent:false},
    ];
  },
};

export default withNextIntl(nextConfig);
