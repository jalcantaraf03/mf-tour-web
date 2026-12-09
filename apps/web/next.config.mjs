const API_URL = process.env.API_URL || 'http://localhost:4101';

/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@mftour/shared'],
  async rewrites() {
    // El navegador habla siempre con el mismo origen (/api/*): sin CORS y la cookie del admin queda en el sitio.
    return [{ source: '/api/:path*', destination: `${API_URL}/:path*` }];
  },
};
export default nextConfig;
