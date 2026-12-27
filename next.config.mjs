export default {
  distDir: process.env.NEXT_PUBLIC_E2E === "1" ? ".next-test" : ".next",
  output: "standalone",
  devIndicators: false,
};
