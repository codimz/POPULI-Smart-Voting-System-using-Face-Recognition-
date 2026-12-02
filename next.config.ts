import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  output: "standalone",
  // Pin the Turbopack root to this repo so a lockfile in a parent
  // directory is not picked up as the workspace root.
  turbopack: {
    root: path.resolve("."),
  },
};

export default nextConfig;
