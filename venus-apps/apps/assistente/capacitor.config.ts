import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.vetorialtech.venus",
  appName: "Valeny AI",
  webDir: "dist",
  android: { allowMixedContent: false },
  server: { androidScheme: "https" }
};

export default config;
