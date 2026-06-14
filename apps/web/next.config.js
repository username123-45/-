/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@telemed/shared'],
  output: 'standalone',
  images: { remotePatterns: [{ protocol: 'http', hostname: 'localhost' }] },
};

module.exports = nextConfig;
