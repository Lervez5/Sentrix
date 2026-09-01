import type { NextConfig } from "next";
import createMDX from "@next/mdx";
import path from "path";

const nextConfig: NextConfig = {
    pageExtensions: ["js", "jsx", "md", "mdx", "ts", "tsx"],
    // Pin the workspace root to the frontend/ directory. The repo has a
    // second lockfile (pnpm-lock.yaml) at the root for the Rust CLI, which
    // makes Next.js auto-detect the wrong root and emit a warning. Setting
    // this explicitly is the supported way to suppress it.
    outputFileTracingRoot: path.join(__dirname),
};

const withMDX = createMDX({
    // Add markdown plugins here, as desired
});

export default withMDX(nextConfig);
