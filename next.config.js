/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "placehold.co" },
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "http2.mlstatic.com" },
      // Dominios de prueba por si redirige
      { protocol: "https", hostname: "images.placehold.co" },
      { protocol: "https", hostname: "**.placehold.co" },
    ],
  },
};

module.exports = nextConfig;