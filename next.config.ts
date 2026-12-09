import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseHostname = supabaseUrl ? new URL(supabaseUrl).hostname : null;

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: supabaseHostname
      ? [
          {
            protocol: "https",
            hostname: supabaseHostname,
            pathname: "/storage/v1/object/public/cms-media/**",
          },
        ]
      : [],
  },
  async redirects() {
    return [
      {
        source: "/kategoriler/balonlar",
        destination: "/kategoriler/balonlar-balon-aksesuarlari",
        statusCode: 301,
      },
      {
        source: "/kategoriler/dogum-gunu",
        destination: "/kategoriler/parti-malzemeleri",
        statusCode: 301,
      },
      {
        source: "/kategoriler/baby-shower",
        destination: "/kategoriler/bebek-dogum-urunleri",
        statusCode: 301,
      },
      {
        source: "/kategoriler/kina-bekarliga-veda",
        destination: "/kategoriler/kina-bekarliga-veda-urunleri",
        statusCode: 301,
      },
      {
        source: "/kategoriler/tul-kurdele-tuhafiye",
        destination: "/kategoriler/tul-cesitleri-kurdele-tuhafiye-aksesuar",
        statusCode: 301,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
