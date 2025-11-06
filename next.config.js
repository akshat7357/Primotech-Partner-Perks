/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: { ignoreDuringBuilds: true },
  images: { unoptimized: true },

  async rewrites() {
    return [
      {
        // ✅ Let all /api/* requests hit Next.js routes (your proxy)
        source: "/api/:path*",
        destination: "/api/:path*", 
      },
    ];
  },

  env: {
    USER_BACKEND_URL:
      process.env.USER_BACKEND_URL ||
      "https://staging-perks-api.physiciansweekly.com",
    USER_IAP_CLIENT_ID:
      process.env.USER_IAP_CLIENT_ID ||
      "769631004204-v50lecanmuuc8t4n3la9rt00en39i3jo.apps.googleusercontent.com",
  },
};

module.exports = nextConfig;
