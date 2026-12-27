/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  images: { unoptimized: true },
  // Optional relative asset paths, so the exported folder can be opened from any path.
  assetPrefix: process.env.RELATIVE_ASSETS ? "." : undefined,
};
export default nextConfig;
