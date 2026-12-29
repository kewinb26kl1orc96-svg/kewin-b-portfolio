import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "");
  const basePath = env.VITE_BASE_PATH || "/";

  return {
    base: basePath,
    plugins: [react()],
    server: {
      host: "127.0.0.1",
      port: 4780,
      strictPort: true,
      proxy: {
        "/api": {
          target: "http://127.0.0.1:8790",
          changeOrigin: true,
        },
        "/media": {
          target: "http://127.0.0.1:8790",
          changeOrigin: true,
        },
      },
    },
    preview: {
      host: "127.0.0.1",
      port: 4780,
      strictPort: true,
      proxy: {
        "/api": {
          target: "http://127.0.0.1:8790",
          changeOrigin: true,
        },
        "/media": {
          target: "http://127.0.0.1:8790",
          changeOrigin: true,
        },
      },
    },
  };
});
