import type { NextConfig } from "next";

// The CopilotKit runtime logs with pino, which must not be bundled.
const nextConfig: NextConfig = {
  serverExternalPackages: ["pino", "thread-stream"],
};

export default nextConfig;
