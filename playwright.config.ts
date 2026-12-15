export default {
  testMatch: "**/site.spec.ts",
  use: { channel: "chrome", baseURL: "http://localhost:5188" },
  webServer: {
    command: "npm run dev -- --port 5188",
    url: "http://localhost:5188",
    reuseExistingServer: true,
  },
};
