/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    formats: ['image/webp', 'image/avif'],
    deviceSizes: [320, 420, 768, 1024, 1200],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
  // Optimize for low bandwidth
  compress: true,
  poweredByHeader: false,
  // Enable service worker for offline capabilities
  swcMinify: true,
}

module.exports = nextConfig