import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // With one root layout per language, a thrown notFound() reaches the server as an empty error shell.
  experimental: {
    globalNotFound: true,
  },
  turbopack: {
    root: __dirname,
  },
  async redirects() {
    return [
      {
        source: "/proyectos/iparts-erp",
        destination: "/proyectos/iparts-platform",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
