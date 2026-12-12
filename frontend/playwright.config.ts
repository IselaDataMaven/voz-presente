import { defineConfig } from "@playwright/test";

// Usa Chrome instalado (channel "chrome") o la ruta en CHROME_PATH. Requiere `npm run build` previo.
export default defineConfig({
  testDir: "./e2e",
  timeout: 60_000,
  reporter: "list",
  use: {
    baseURL: "http://localhost:4173",
    launchOptions: { executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] },
    channel: process.env.CHROME_PATH ? undefined : "chrome",
  },
  webServer: { command: "npm run preview", url: "http://localhost:4173", reuseExistingServer: true, timeout: 60_000 },
});
