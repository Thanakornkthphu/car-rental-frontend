import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
