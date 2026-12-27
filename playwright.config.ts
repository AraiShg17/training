import { defineConfig } from "@playwright/test";
const baseURL = "http://127.0.0.1:3198";
export default defineConfig({
  testDir: "e2e",
  timeout: 60000,
  use: { baseURL, viewport: { width: 375, height: 812 } },
  webServer: {
    command: "NEXT_PUBLIC_E2E=1 npm run dev -- --webpack -H 127.0.0.1 -p 3198",
    url: baseURL,
  },
});
