import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  distDir: process.env.NEXT_E2E === "1" ? ".next-e2e" : ".next",
  logging: { serverFunctions: false },
  images: {
    remotePatterns: [
      { hostname: "api.dicebear.com" },
      { hostname: "loremflickr.com" },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/y5kypjnh/image/upload/**",
      },
    ],
  },
};

export default nextConfig;
