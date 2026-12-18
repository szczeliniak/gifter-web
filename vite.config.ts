/// <reference types="vitest/config" />
import { defineConfig, loadEnv } from "vite";
import vue from "@vitejs/plugin-vue";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
  // The backend behind the dev server's `/api`, from the shell or a `.env` file. WireMock by default.
  const { API_URL } = loadEnv(mode, process.cwd(), "API_");

  return {
    plugins: [vue(), tailwindcss()],
    test: {
      environment: "happy-dom",
      restoreMocks: true,
      unstubGlobals: true,
    },
    build: {
      rolldownOptions: {
        output: {
          // Without a name the shared dependencies end up in a chunk named after an arbitrary component.
          codeSplitting: { groups: [{ name: "vendor", test: /node_modules/ }] },
        },
      },
    },
    server: {
      proxy: {
        "/api": API_URL || "http://localhost:8082",
      },
    },
  };
});
