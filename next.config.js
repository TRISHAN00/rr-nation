/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "api.runrisenation.com",
      },
      {
        protocol: "https",
        hostname: "cms.runrisenation.com",
      },
    ],
  },
};

export default nextConfig;
