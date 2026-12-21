import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // With one root layout per language, a thrown notFound() reaches the server as an empty error shell.
  experimental: {
    globalNotFound: true,
  },
  turbopack: {
    root: __dirname,
  },
  images: {
    // The defaults plus 512: a 280px portrait shot on a 1.75x phone needs 490px and would otherwise get 640.
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384, 512],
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
