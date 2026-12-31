import type { NextConfig } from "next";

// Both settings stop `next dev` from writing AGENTS.md into the repo.
const nextConfig: NextConfig = { agentRules: false, experimental: { agentUpgrade: false } };

export default nextConfig;
