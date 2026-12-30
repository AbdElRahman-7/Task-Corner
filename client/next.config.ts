import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: {
    ignoreBuildErrors: false,
  },
  transpilePackages: ["react-data-grid"],
  // sassOptions: {
  //   silenceDeprecations: ["legacy-js-api", "import"],
  // },
  // force restart
  // Docker builds only the client folder. On Vercel, dependencies are in the repository root,
  // so limiting tracing to this folder would leave Next.js out of the deployed functions.
  ...(process.env.VERCEL
    ? {}
    : { output: "standalone" as const, outputFileTracingRoot: process.cwd() }),
};

export default nextConfig;
