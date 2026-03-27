import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  output: "export",
  distDir: "dist",
  allowedDevOrigins: [
    "ais-dev-yg4ou7oevmc3vfnozcxo5c-462906461571.asia-southeast1.run.app",
    "ais-pre-yg4ou7oevmc3vfnozcxo5c-462906461571.asia-southeast1.run.app",
    "localhost:3000"
  ]
};

export default nextConfig;
