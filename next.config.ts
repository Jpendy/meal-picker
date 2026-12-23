import type { NextConfig } from "next";

const config: NextConfig = {
  // Otherwise `next dev` writes its own coding-agent instructions into the repo.
  agentRules: false,
  experimental: { agentUpgrade: false },
  // Bundling breaks how PGlite finds its WebAssembly files, so Node loads it from node_modules.
  serverExternalPackages: ["@electric-sql/pglite"],
};

export default config;
