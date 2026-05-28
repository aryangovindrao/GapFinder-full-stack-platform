/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "ph-files.imgix.net" },
      { protocol: "https", hostname: "ph-avatars.imgix.net" },
      { protocol: "https", hostname: "**.producthunt.com" },
    ],
  },
};

module.exports = nextConfig;
