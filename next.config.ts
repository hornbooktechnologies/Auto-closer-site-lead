import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  distDir: process.env.VERCEL
    ? '.next'
    : process.env.NODE_ENV === 'production'
      ? '.next-prod'
      : '.next',
  async rewrites() {
    const backend = process.env.BACKEND_API_URL || 'http://127.0.0.1:4000';
    return [{ source: '/api/:path*', destination: backend + '/api/:path*' }];
  },
};

export default nextConfig;
