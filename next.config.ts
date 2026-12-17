import type { NextConfig } from "next";
import path from "node:path";

const loader = path.resolve("scripts/csv-loader.cjs");
const nextConfig: NextConfig = {
  devIndicators: false,
  turbopack: { rules: { "*.csv": { loaders: [loader], as: "*.js" } } },
  webpack(config) {
    config.module.rules.push({ test: /\.csv$/, use: [loader] });
    return config;
  },
};

export default nextConfig;
