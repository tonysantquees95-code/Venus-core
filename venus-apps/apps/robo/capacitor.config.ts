import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.vetorialtech.venus.robo",
  appName: "Valen Robô",
  webDir: "dist",
  android: { allowMixedContent: false },
  server: { androidScheme: "https" }
};

export default config;
