export default {
  distDir: process.env.NEXT_PUBLIC_E2E === "1" ? ".next-test" : ".next",
  output: "standalone",
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [
          { type: "host", value: "training-w3zhqq57fq-an\\.a\\.run\\.app" },
        ],
        permanent: false,
        destination:
          "https://training-714015956955.asia-northeast1.run.app/:path*",
      },
    ];
  },
  devIndicators: false,
};
