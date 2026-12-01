/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  reactCompiler: true,
  experimental: {
    // the icon set has thousands of icons; load only the ones the site uses
    optimizePackageImports: ["@remixicon/react"],
  },
};

export default nextConfig;
