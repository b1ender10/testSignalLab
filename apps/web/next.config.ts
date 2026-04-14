import type { NextConfig } from "next";

/** In Docker, set to http://grafana:3000. On host dev, Grafana is mapped to 3002. */
const grafanaOrigin =
  process.env.GRAFANA_INTERNAL_URL || "http://127.0.0.1:3002";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/grafana/:path*",
        destination: `${grafanaOrigin}/:path*`,
      },
    ];
  },
};

export default nextConfig;
