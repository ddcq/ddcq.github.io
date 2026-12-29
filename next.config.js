const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
})

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  devIndicators: false,
  // Accès au serveur de dev depuis le réseau local / l'hôte (sinon Next 16
  // bloque les ressources /_next et l'application reste sur l'écran SIGNAL).
  allowedDevOrigins: ['192.168.1.140', '100.111.155.3'],
  images: {
    unoptimized: true,
  },
}

module.exports = withBundleAnalyzer(nextConfig)
