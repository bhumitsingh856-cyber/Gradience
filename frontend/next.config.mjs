import createMDX from "@next/mdx";
import math from "remark-math";
import gfm from "remark-gfm";
import katex from "rehype-katex";

const withMdx = createMDX({
  options: { remarkPlugins: [math, gfm], rehypePlugins: [katex] },
});
export default withMdx({
  outputFileTracingRoot: process.cwd(),
  devIndicators: false,
  allowedDevOrigins: ["127.0.0.1"],
  agentRules: false,
  experimental: { agentUpgrade: false },
  async headers() {
    return [
      {
        source: "/python/:path*",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Cross-Origin-Resource-Policy", value: "cross-origin" },
        ],
      },
    ];
  },
});
