import type { NextConfig } from "next";
import { POTENCIA_DASHBOARD_APK_PATH } from "./lib/downloads";

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/downloads",
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
      {
        // next.config redirects discard custom headers, so the 307 itself is
        // issued in middleware. This entry still covers the path if that
        // redirect is not what answers the request.
        source: POTENCIA_DASHBOARD_APK_PATH,
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
    ];
  },
};

export default nextConfig;
